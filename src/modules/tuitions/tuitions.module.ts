import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tuition, TuitionSchema } from './schemas/tuition.schema';
import { TuitionsController } from './tuitions.controller';
import { TuitionsService } from './tuitions.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Tuition.name, schema: TuitionSchema }])],
  controllers: [TuitionsController],
  providers: [TuitionsService],
  exports: [TuitionsService, MongooseModule],
})
export class TuitionsModule {}
