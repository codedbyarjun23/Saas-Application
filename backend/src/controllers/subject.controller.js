const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getSubjects = async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: { userId: req.user.id },
      include: { topics: true },
    });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.createSubject = async (req, res) => {
  try {
    const { name } = req.body;
    
    // Tier limit check
    if (req.user.tier === 'FREE') {
      const count = await prisma.subject.count({ where: { userId: req.user.id } });
      if (count >= 3) {
        return res.status(403).json({ message: 'Free tier limited to 3 subjects. Please upgrade.' });
      }
    }

    const subject = await prisma.subject.create({
      data: {
        name,
        userId: req.user.id,
      },
      include: { topics: true },
    });
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    
    const subject = await prisma.subject.findUnique({ where: { id } });
    if (!subject || subject.userId !== req.user.id) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    await prisma.subject.delete({ where: { id } });
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
