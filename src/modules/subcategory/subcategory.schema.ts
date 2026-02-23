import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Category } from '../category/category.schema';

export type SubCategoryDocument = SubCategory & Document;

@Schema({ timestamps: true })
export class SubCategory {
    @Prop({ required: true })
    name: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', required: true })
    categoryId: MongooseSchema.Types.ObjectId;

    @Prop({ default: false })
    isDeleted: boolean;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);

import { model } from 'mongoose';
export const SubCategoryModel = model<SubCategoryDocument>('SubCategory', SubCategorySchema);

// Index for search and filtering
SubCategorySchema.index({ name: 'text' });
SubCategorySchema.index({ categoryId: 1 });
