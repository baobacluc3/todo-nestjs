// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { LoginUserDto } from '../user/dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { Role } from 'src/user/enums/role.enum';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginUserDto) {
    const user = await this.userRepo.findOne({where: {email: dto.email}});
    if(!user) throw new UnauthorizedException('invalid credential');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if(!isMatch) throw new UnauthorizedException('invalid credential');

    const payload = {sub: user.id, email:user.email};
    const access_token = this.jwtService.sign(payload,{
      secret: this.configService.get('JWT_ACCESS_SECRET')
    })
  }

  // async validateUser(email: string, password: string): Promise<any> {
  //   try {
  //     const user = await this.userService.findByEmail(email);
  //     const isPasswordMatching = await bcrypt.compare(password, user.password);
      
  //     if (isPasswordMatching) {
  //       const { password, ...result } = user;
  //       return result;
  //     }
      
  //     return null;
  //   } catch (error) {
  //     return null;
  //   }
  // }

  // async login(loginUserDto: LoginUserDto) {
  //   const { email, password } = loginUserDto;
  //   const user = await this.validateUser(email, password);
    
  //   if (!user) {
  //     throw new UnauthorizedException('Invalid credentials');
  //   }
    
  //   const payload: JwtPayload = { 
  //     sub: user.id, 
  //     email: user.email,
  //     username: user.username,
  //     role: user.role
  //   };
    
  //   return {
  //     access_token: this.jwtService.sign(payload),
  //     user: {
  //       id: user.id,
  //       email: user.email,
  //       username: user.username,
  //       role: user.role
  //     },
  //   };
  // }
}