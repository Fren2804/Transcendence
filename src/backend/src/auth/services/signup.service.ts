import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/core/database/prisma/prisma.service';
import { SignupDto } from 'src/auth/dto/signup.dto';
import * as bcrypt from 'bcrypt';
import { AppException, ErrorCode } from 'src/common/exceptions';

@Injectable()
export class SignupService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(data: SignupDto) {
    try {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
    });

    if (existingUser) {
      if (existingUser.email === data.email) {
        throw new AppException(ErrorCode.EMAIL_ALREADY_IN_USE);
      } else {
        throw new AppException(ErrorCode.USERNAME_ALREADY_IN_USE);
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.client.$transaction(async (prisma) => {
      const createdUser = await prisma.user.create({
        data: {
          email: data.email,
          username: data.username,
          password: hashedPassword,
        },
      });

      await prisma.playlist.create({
        data: {
          userId: createdUser.id,
          title: createdUser.username,
          fav: true,
          coverKey: '/src/assets/images/playlists/likedtrackslogo.png',
        },
      });

      await prisma.settings.create({
					data: {
						userId: createdUser.id,
						theme: 'light',
						language: 'en',
						pushNotifications: false,
						emailNotifications: false,
					},
				});

				await prisma.historial.create({
					data: {
						id: createdUser.id,
						userId: createdUser.id,
					},
				});

      return createdUser;
    });

    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload);

    return { access_token: token };
  } catch (error) {
      console.log(error);
      return error;
    }
  }
}
