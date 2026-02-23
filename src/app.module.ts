import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CategoryModule } from './modules/category/category.module';
import { SubCategoryModule } from './modules/subcategory/subcategory.module';
import { CourseModule } from './modules/course/course.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => {
                const uri = configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/backendAssignment';
                console.log('Connecting to MongoDB at:', uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Hide credentials
                return { uri };
            },
            inject: [ConfigService],
        }),
        CategoryModule,
        SubCategoryModule,
        CourseModule,
    ],
})
export class AppModule { }
