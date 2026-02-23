import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CategoryDocument = Category & Document;

@Schema({ timestamps: true })
export class Category {
    @Prop({ required: true, unique: true })
    name: string;

    @Prop({ default: false })
    isDeleted: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

import { model } from 'mongoose';
export const CategoryModel = model<CategoryDocument>('Category', CategorySchema);

// Index for search
CategorySchema.index({ name: 'text' });
