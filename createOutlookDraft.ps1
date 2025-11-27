param (
    [string]$Subject,
    [string]$Body,
    [string]$Recipient,
    [string]$AttachmentPath
)

# יצירת אובייקט Outlook
$Outlook = New-Object -ComObject Outlook.Application
$MailItem = $Outlook.CreateItem(0) # 0 עבור מייל רגיל

Write-Host "Running script with parameters:"
Write-Host "Subject: $Subject"
Write-Host "Body: $Body"
Write-Host "Recipient: $Recipient"
Write-Host "AttachmentPath: $AttachmentPath"

# הגדרת פרטי המייל
$MailItem.Subject = $Subject
$MailItem.Body = $Body
$MailItem.To = $Recipient

if (Test-Path $AttachmentPath) {
    $MailItem.Attachments.Add($AttachmentPath)
} else {
    Write-Host "Attachment path not found: $AttachmentPath"
}

# פתיחת טיוטת המייל
$MailItem.Display()
