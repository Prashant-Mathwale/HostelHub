import Mess from '../models/Mess.js';

const emptySchedule = () => ({
  monday: { breakfast: '', lunch: '', dinner: '' },
  tuesday: { breakfast: '', lunch: '', dinner: '' },
  wednesday: { breakfast: '', lunch: '', dinner: '' },
  thursday: { breakfast: '', lunch: '', dinner: '' },
  friday: { breakfast: '', lunch: '', dinner: '' },
  saturday: { breakfast: '', lunch: '', dinner: '' },
  sunday: { breakfast: '', lunch: '', dinner: '' },
});

export const getCurrentMess = async (req, res) => {
  try {
    const now = new Date();
    const menu = await Mess.findOne({ weekStartDate: { $lte: now } })
      .sort({ weekStartDate: -1 })
      .populate('createdBy', 'name');
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllMess = async (req, res) => {
  try {
    const menus = await Mess.find().populate('createdBy', 'name').sort({ weekStartDate: -1 });
    res.json(menus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMess = async (req, res) => {
  try {
    const menu = await Mess.create({
      ...req.body,
      schedule: req.body.schedule || emptySchedule(),
      createdBy: req.user._id,
    });
    res.status(201).json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMess = async (req, res) => {
  try {
    const menu = await Mess.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!menu) return res.status(404).json({ message: 'Menu not found' });
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMess = async (req, res) => {
  try {
    const menu = await Mess.findByIdAndDelete(req.params.id);
    if (!menu) return res.status(404).json({ message: 'Menu not found' });
    res.json({ message: 'Menu deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
