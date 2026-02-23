import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { CategoryModel } from './modules/category/category.schema';
import { SubCategoryModel } from './modules/subcategory/subcategory.schema';
import { CourseModel } from './modules/course/course.schema';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/backendAssignment';

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await CategoryModel.deleteMany({});
        await SubCategoryModel.deleteMany({});
        await CourseModel.deleteMany({});
        console.log('Cleared existing data.');

        // 1. Create Categories
        const categories = await CategoryModel.insertMany([
            { name: 'Development' },
            { name: 'Business' },
            { name: 'Design' },
            { name: 'Marketing' },
        ]);
        console.log('Categories seeded.');

        // 2. Create SubCategories
        const subCategories = await SubCategoryModel.insertMany([
            { name: 'Web Development', categoryId: categories[0]._id },
            { name: 'Mobile App Development', categoryId: categories[0]._id },
            { name: 'Finance', categoryId: categories[1]._id },
            { name: 'Management', categoryId: categories[1]._id },
            { name: 'Graphic Design', categoryId: categories[2]._id },
            { name: 'UI/UX Design', categoryId: categories[2]._id },
            { name: 'SEO', categoryId: categories[3]._id },
        ]);
        console.log('SubCategories seeded.');

        // 3. Create Courses
        await CourseModel.insertMany([
            {
                title: 'Complete Web Bootcamp',
                description: 'Learn HTML, CSS, JS and Node.js',
                categoryIds: [categories[0]._id],
                subcategoryIds: [subCategories[0]._id],
            },
            {
                title: 'Business Management Mastery',
                description: 'Everything you need to know about management',
                categoryIds: [categories[1]._id],
                subcategoryIds: [subCategories[3]._id],
            },
            {
                title: 'Modern UI/UX Design',
                description: 'Design beautiful interfaces with Figma',
                categoryIds: [categories[2]._id],
                subcategoryIds: [subCategories[5]._id],
            },
            {
                title: 'Fullstack Marketing Strategy',
                description: 'Combine Marketing and SEO',
                categoryIds: [categories[3]._id],
                subcategoryIds: [subCategories[6]._id],
            },
        ]);
        console.log('Courses seeded.');

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
}

seed();
