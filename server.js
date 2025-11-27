const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

const app = express();
const port = 2300;

app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

// הגדרת multer לאחסון קבצים בתיקיית uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// פונקציה לבדוק אם כתובת דוא"ל תקינה
const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

// נתיב GET שיחזיר את הדף הראשי (ה־HTML)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// נתיב POST לשליחת המייל
app.post('/send-email', upload.single('attachment'), (req, res) => {
    const { subject, body, recipient } = req.body;
    const attachmentPath = path.join(__dirname, req.file ? req.file.path : '');

    // מפצל את הכתובות לפי פסיקים
    const recipients = recipient.split(',').map(r => r.trim());

    // בודק אם כל כתובת דוא"ל תקינה
    const invalidEmails = recipients.filter(rec => !isValidEmail(rec));
    if (invalidEmails.length > 0) {
        return res.status(400).json({ error: 'Invalid email addresses: ' + invalidEmails.join(', ') });
    }

    // יצירת טיוטה לכל כתובת
    const promises = recipients.map(rec => {
        return new Promise((resolve, reject) => {
            const command = `powershell.exe -ExecutionPolicy Bypass -File "createOutlookDraft.ps1" -Subject "${subject}" -Body "${body}" -Recipient "${rec}" -AttachmentPath "${attachmentPath}"`;

            exec(command, (error, stdout, stderr) => {
                if (error) {
                    console.error('Error:', error);
                    return reject(error.message);
                }
                if (stderr) {
                    console.error('Stderr:', stderr);
                    return reject(stderr);
                }
                console.log('Stdout for recipient', rec, ':', stdout);
                resolve();
            });
        });
    });

    // מחכה לכל הטיוטות להיווצר
    Promise.all(promises)
        .then(() => {
            res.json({ message: 'Drafts created successfully for all recipients' });
        })
        .catch(error => {
            res.status(500).json({ error: error });
        });
});

// הפעלת השרת
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
