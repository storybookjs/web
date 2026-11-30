import { User } from '@repo/ui';

const testimonials = [
  {
    quote:
      "Storybook is such a pivotal tool not just for workbenching a component in isolation, but also to communicate your component's use cases and API to your whole team. You NEED to learn how to use Storybook, and this is the place to learn.",
    src: 'https://avatars2.githubusercontent.com/u/9523719',
    name: 'Kyle Holmberg',
    detail: 'Engineer at Air',
  },
  {
    quote:
      'I was amazed at how easy it was to build a Design System with Storybook! The guide provided here is just perfect. Everything is explained step by step, from the setup of the repository to the deployment, including the tests and the generation of the documentation.',
    src: 'https://avatars2.githubusercontent.com/u/19664438',
    name: 'Michèle Legait',
    detail: 'Engineer at PROS',
  },
  {
    quote:
      'Design systems are rapidly growing in popularity. It can be overwhelming for developers to understand where to start. This guide will kickstart your design system using industry standard best practices.',
    src: 'https://avatars2.githubusercontent.com/u/9113740',
    name: 'Lee Robinson',
    detail: 'Engineer at Vercel',
  },
];

/** What readers say about the guides */
export function Testimonials() {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold">200,000+ readers so far</h2>
      <div className="flex flex-col gap-10 md:flex-row md:justify-between md:gap-20">
        {testimonials.map(({ quote, ...person }) => (
          <figure className="md:flex-[0_1_300px]" key={person.name}>
            <blockquote className="text-lg leading-8 text-zinc-700 dark:text-slate-300">
              {quote}
            </blockquote>
            <figcaption className="mt-5">
              <User {...person} />
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
