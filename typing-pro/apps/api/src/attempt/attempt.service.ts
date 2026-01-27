import { Injectable } from '@nestjs/common';
import { CreateAttemptDto } from './dto/create-attempt.dto';
import { UpdateAttemptDto } from './dto/update-attempt.dto';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AttemptService {
  constructor(private prisma: PrismaService) { }

  create(userId: string, createAttemptDto: CreateAttemptDto) {
    return this.prisma.attempt.create({
      data: {
        ...createAttemptDto,
        userId,
      },
    });
  }

  findAll() {
    return this.prisma.attempt.findMany();
  }

  findAllForUser(userId: string) {
    return this.prisma.attempt.findMany({
      where: { userId },
      include: { lesson: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return this.prisma.attempt.findUnique({
      where: { id },
    });
  }

  update(id: string, updateAttemptDto: UpdateAttemptDto) {
    return this.prisma.attempt.update({
      where: { id },
      data: updateAttemptDto,
    });
  }

  remove(id: string) {
    return this.prisma.attempt.delete({
      where: { id },
    });
  }
}
