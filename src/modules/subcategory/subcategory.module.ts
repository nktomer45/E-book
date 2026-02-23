import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SubCategoryService } from './subcategory.service';
import { SubCategoryController } from './subcategory.controller';
import { SubCategory, SubCategorySchema } from './subcategory.schema';
import { Category, CategorySchema } from '../category/category.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: SubCategory.name, schema: SubCategorySchema },
            { name: Category.name, schema: CategorySchema },
        ]),
    ],
    controllers: [SubCategoryController],
    providers: [SubCategoryService],
    exports: [SubCategoryService],
})
export class SubCategoryModule { }
