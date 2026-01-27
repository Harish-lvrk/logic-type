import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { AttemptService } from './attempt.service';
import { CreateAttemptDto } from './dto/create-attempt.dto';
import { UpdateAttemptDto } from './dto/update-attempt.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('attempts')
export class AttemptController {
  constructor(private readonly attemptService: AttemptService) { }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Request() req: any, @Body() createAttemptDto: CreateAttemptDto) {
    return this.attemptService.create(req.user.userId, createAttemptDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  findAllMyAttempts(@Request() req: any) {
    return this.attemptService.findAllForUser(req.user.userId);
  }

  @Get() // Admin only? Leaving public for now or un-guarded
  findAll() {
    return this.attemptService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attemptService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAttemptDto: UpdateAttemptDto) {
    return this.attemptService.update(id, updateAttemptDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.attemptService.remove(id);
  }
}
