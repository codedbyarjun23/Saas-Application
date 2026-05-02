const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.createTopic = async (req, res) => {
  try {
    const { title, priority, deadline, subjectId } = req.body;
    
    // verify subject belongs to user
    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject || subject.userId !== req.user.id) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const topic = await prisma.topic.create({
      data: {
        title,
        priority: priority || 'MEDIUM',
        deadline: deadline ? new Date(deadline) : null,
        subjectId,
      },
    });
    res.status(201).json(topic);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateTopicStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // PENDING, IN_PROGRESS, COMPLETED

    const topic = await prisma.topic.findUnique({
      where: { id },
      include: { subject: true }
    });

    if (!topic || topic.subject.userId !== req.user.id) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    const updatedTopic = await prisma.topic.update({
      where: { id },
      data: { status },
    });
    res.json(updatedTopic);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
