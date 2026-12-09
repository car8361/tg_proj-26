import {
  Controller, Get, Post, Body, HttpCode, Req, Ip, UseGuards, Res, Query, ConflictException,
  InternalServerErrorException, Delete, HttpException, HttpStatus, UnauthorizedException, ForbiddenException, Patch
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from './dto/login.dto.js';
import type {Request, Response} from "express";
import {NotVerified, SessionUID} from './auth.guard.js';
import { SessionUserId } from '../common/decorators/session-user-id/session-user-id.decorator.js';
import {EmailDto, UsernameDto} from './dto/auth.dto.js';
import { $2faDto } from './dto/$2fa.dto.js';
import {Throttle} from "@nestjs/throttler";

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Throttle({default: {ttl: 60 * 1000 * 5, limit: 5}})
  @Post('register')
  @HttpCode(201)
  async register(@Body() body: RegisterDto, @Ip() ip: string, @Req() req: Request)  {
    await this.authService.successCaptchaOrThrow(body.captchaToken);
    const { username, email, password, confirmPassword } = body;
    if (password !== confirmPassword) {
      throw new HttpException("Passwords don't match", 400);
    }
    const userId = await this.authService.registerUser(username, email, password, ip);
    await this.authService.sendMailCode(email, userId);
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err: Error) => (err ? reject(err) : resolve()));
    });
    req.session.userId = String(userId);
    req.session.verified = false;
    req.session.username = String(username);
    return;
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto, @Req() req: Request) {
    const {identifier, password} = body;
    const user = await this.authService.loginUser(identifier, password);
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err: Error) => (err ? reject(err) : resolve()));
    });
    req.session.userId = String(user.id);
    req.session.verified = user.verified;
    req.session.username = String(user.username);
    return;
  }

  @Throttle({default: {ttl: 30 * 1000, limit: 1}})
  @Post("resend")
  @UseGuards(SessionUID)
  @UseGuards(NotVerified)
  @HttpCode(200)
  async resend(@SessionUserId() userId: bigint) {
    const mail = await this.authService.getMailFromUserId(userId);
    await this.authService.sendMailCode(mail, userId);
    return;
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(SessionUID)
  async logout(@Req() req: Request, @Res({passthrough: true}) res: Response) {
    const userId = req.session.userId;
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err: Error) => (err ? reject(err) : resolve()));
    })
    res.clearCookie(process.env.SESSION_NAME!);
    this.authService.logoutEmit(userId);
    return {ok: true};
  }

  @Throttle({default: {ttl: 5 * 1000 * 60, limit: 10}})
  @Patch('verify')
  @UseGuards(SessionUID)
  @UseGuards(NotVerified)
  @HttpCode(201)
  async verify(
    @Req() req: Request,
    @Res({passthrough: true}) res: Response,
    @Body() body: $2faDto,
    @SessionUserId() userId: bigint,
  ) {
    console.log(body);
    const { code } = body;
    await this.authService.verifyCode(code, userId, req.ip ?? "Neznámá IP adresa");
    req.session.verified = true;
    return {ok: true};
  }

  @Get('user')
  @HttpCode(200)
  async user(@Query() { username }: UsernameDto) {
    let user = await this.authService.getUser(username);
    if (!user?.id) {
      return;
    }
    throw new ConflictException();
  }

  @Get('email')
  @HttpCode(200)
  async email(@Query() { email }: EmailDto) {
    let user = await this.authService.getEmail(email);
    if (!user?.id) {
      return;
    }
    throw new ConflictException();
  }

  @Get('me')
  @HttpCode(200)
  async me(@Req() req: Request) {
    return {userId: req.session.userId, verified: req.session.verified, username: req.session.username};
  }
}
