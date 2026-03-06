import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller()
export class AppController {
  @Get('/')
  getWelcome(@Res() res: Response) {
    res.status(200).json({
      status: true,
      message: 'Welcome to Gaurdian!',
    });
  }

  @Get('*')
  handleNotFound(@Res() res: Response) {
    res.status(404).json({
      status: false,
      message: "You've entered an invalid URL",
    });
  }
}
