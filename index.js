require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();

// תמיכה בקבלת נתונים בפורמטים שונים מימות המשיח
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// אתחול Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.all('/gemini-handler', async (req, res) => {
    // קבלת הקלט שנשלח מימות המשיח (בפרמטר ApiText)
    const userText = req.query.ApiText || req.body.ApiText;

    if (!userText) {
        return res.send('id_list_message=t-לא התקבלה שאלה');
    }

    try {
        // שליחת הטקסט ל-Gemini
        const result = await model.generateContent(userText);
        const responseText = result.response.text();

        // ניקוי תווים מיוחדים שיכולים להרוס את ההקראה בימות המשיח
        const cleanText = responseText.replace(/[*#_`~]/g, '');

        // החזרת התשובה בפורמט הקראת טקסט של ימות המשיח
        res.send(`id_list_message=t-${encodeURIComponent(cleanText)}`);
    } catch (error) {
        console.error(error);
        res.send('id_list_message=t-אירעה שגיאה בעיבוד השאלה');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});