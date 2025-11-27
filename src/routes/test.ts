import express from 'express';
import bcrypt from 'bcryptjs';

const router = express.Router();

router.post('/hash-password', async (req: express.Request, res: express.Response) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    
    res.json({
      success: true,
      password: password,
      hash: hash
    });
  } catch (error) {
    console.error('Hash error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating hash'
    });
  }
});

export default router;