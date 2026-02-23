import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type CourseDocument = Course & Document;

@Schema({ timestamps: true })
export class Course {
    @Prop({ required: true })
    title: string;

    @Prop()
    description: string;

    @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Category' }], required: true })
    categoryIds: MongooseSchema.Types.ObjectId[];

    @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'SubCategory' }], required: true })
    subcategoryIds: MongooseSchema.Types.ObjectId[];

    @Prop({ default: false })
    isDeleted: boolean;
}

export const CourseSchema = SchemaFactory.createForClass(Course);

import { model } from 'mongoose';
export const CourseModel = model<CourseDocument>('Course', CourseSchema);

// Index for search
CourseSchema.index({ title: 'text', description: 'text' });
CourseSchema.index({ categoryIds: 1 });
CourseSchema.index({ subcategoryIds: 1 });
