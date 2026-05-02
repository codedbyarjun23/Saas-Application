const { GoogleGenAI } = require('@google/genai');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.generateStudyPlan = async (req, res) => {
  try {
    const { subjects, examDate, difficulty } = req.body;
    
    // Tier limit check
    if (req.user.tier === 'FREE') {
      const count = await prisma.studyPlan.count({ where: { userId: req.user.id } });
      if (count >= 1) {
        return res.status(403).json({ message: 'Free tier limited to 1 AI generation. Please upgrade.' });
      }
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: 'Gemini API key is not configured.' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Generate a detailed study plan for the following subjects: ${subjects.join(', ')}. The exam date is ${examDate}. The difficulty level is ${difficulty}. Format the output as a structured daily schedule with spaced repetition principles built in. Keep it concise but highly actionable.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const aiText = response.text;

    const plan = await prisma.studyPlan.create({
      data: {
        title: `Study Plan for ${subjects.join(', ')}`,
        content: aiText,
        userId: req.user.id,
      }
    });

    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getStudyPlans = async (req, res) => {
  try {
    const plans = await prisma.studyPlan.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
