import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const lessons = [
        {
            title: 'Common Words 1',
            slug: 'common-words-1',
            content: 'the be to of and a in that have I it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us',
        },
        {
            title: 'Sentences 1',
            slug: 'sentences-1',
            content: 'The quick brown fox jumps over the lazy dog. Programming is the art of telling another human what one wants the computer to do. Clean code reads like well-written prose. Simplicity is the soul of efficiency.',
        },
        {
            title: 'JavaScript Basics',
            slug: 'javascript-basics',
            content: 'function helloWorld() { console.log("Hello, World!"); } const x = 10; let y = 20; if (x < y) { return true; } else { return false; } array.map(item => item * 2);',
        }
    ];

    for (const lesson of lessons) {
        await prisma.lesson.upsert({
            where: { slug: lesson.slug },
            update: {},
            create: lesson,
        });
    }

    console.log('Seed data inserted');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
