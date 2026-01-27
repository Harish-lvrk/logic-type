import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LessonModule } from './lesson/lesson.module';
import { AttemptModule } from './attempt/attempt.module';

@Module({
  imports: [AuthModule, LessonModule, AttemptModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
