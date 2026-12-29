import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { TutorsModule } from './modules/tutors/tutors.module';
import { TuitionsModule } from './modules/tuitions/tuitions.module';
import { ApplicationsModule } from './modules/applications/applications.module';
import { EnquiriesModule } from './modules/enquiries/enquiries.module';
import { AdminModule } from './modules/admin/admin.module';
import { ContactModule } from './modules/contact/contact.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>('MONGODB_URI');
        if (!uri) {
          throw new Error(
            'MONGODB_URI is not set. Add your MongoDB Atlas connection string to .env before starting the server.',
          );
        }
        return {
          uri,
          retryAttempts: 3,
          retryDelay: 2000,
        };
      },
    }),
    UsersModule,
    AuthModule,
    TutorsModule,
    TuitionsModule,
    ApplicationsModule,
    EnquiriesModule,
    AdminModule,
    ContactModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
