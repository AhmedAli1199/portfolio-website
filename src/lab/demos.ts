// Everything the Lab pages say. Add a demo here, give it a show in shows.ts, and it gets a page.

export type Demo = {
  slug: string;
  title: string;
  kicker: string;
  hook: string;
  meta: string;
  time: string;
  idea: string[];
  look: { t: string; d: string }[];
  simple: string[];
  papers: { t: string; a: string; u: string; n: string }[];
  words: { t: string; d: string }[];
};

export const DEMOS: Demo[] = [
  {
    slug: "goodharts-garden",
    title: "Goodhart's Garden",
    kicker: "Learning from preferences",
    hook: "Teach a machine which flowers you like. Then watch what happens when it tries too hard to please you.",
    meta: "Pick your favourite flowers, train a reward model on your taste, and watch it get over-optimised. An interactive explanation of RLHF and Goodhart's law.",
    time: "3 minutes",
    idea: [
      "Some goals are easy to recognise and hard to write down. I can't give you a formula for a beautiful flower, but I can point at the one I like.",
      "So we let people choose, and train a small network to predict their choices. That network becomes the reward. Then we train something else to earn as much of that reward as it can. This is the core of reinforcement learning from human feedback, one of the main methods for making language models helpful.",
      "The trouble is that the network only saw a few of your choices. Near those examples it's a decent guess at your taste. Far away from them it's making things up, and training pushes hardest towards exactly the places where it's most wrong in your favour.",
    ],
    look: [
      { t: "The first few flowers get better", d: "A little optimisation is useful. The reward model really did learn something about you." },
      { t: "Then your rating and its score part ways", d: "Its score keeps climbing while yours falls. It can't tell, because nobody asks you any more." },
      { t: "A leash helps", d: "Penalising distance from ordinary flowers keeps it where its guesses are still good. Language model training uses the same trick, called a KL penalty." },
      { t: "So does asking again", d: "Press “Show it what you meant” to choose between the strange flowers it grows now. New answers, right where it was wrong, are worth a lot." },
    ],
    simple: [
      "The reward model is five tiny networks trained on your choices with the Bradley-Terry loss.",
      "The grower is a Gaussian policy over 18 flower genes, trained with REINFORCE.",
      "You play the part of the true reward. In the paper, a much larger model plays that part, so thousands of answers are possible.",
    ],
    papers: [
      { t: "Deep reinforcement learning from human preferences", a: "Christiano, Leike, Brown, Martic, Legg, Amodei (2017)", u: "https://arxiv.org/abs/1706.03741", n: "Where the idea of learning a reward from human comparisons took off." },
      { t: "Scaling laws for reward model overoptimization", a: "Gao, Schulman, Hilton (2022)", u: "https://arxiv.org/abs/2210.10760", n: "Measures how the true reward rises, peaks and falls as you optimise a learned one." },
    ],
    words: [
      { t: "Reward model", d: "A network that predicts which of two things a person would prefer." },
      { t: "Over-optimisation", d: "Pushing a stand-in goal so far that the real goal gets worse." },
      { t: "KL penalty", d: "A cost for behaving very differently from where you started." },
    ],
  },
  {
    slug: "break-a-leg",
    title: "Break a Leg",
    kicker: "Adapting to damage",
    hook: "Break a walking robot's leg. It doesn't know what went wrong, but it knows thousands of ways to walk.",
    meta: "Snap a leg off a simulated six-legged robot and watch it relearn to walk in a few tries. An interactive explanation of MAP-Elites and intelligent trial and error.",
    time: "2 minutes",
    idea: [
      "Most learning systems search for one best answer. That works until the world changes, and then the best answer is the only one you have.",
      "This robot did something different before it was ever hurt. It spent its practice time collecting thousands of good ways to walk that are different from each other: some lean on the left legs, some barely use the middle ones. The result is a map of what its body can do.",
      "When a leg breaks, it treats that map as a set of guesses. It tries the most promising walk. If that goes badly, it lowers its hopes for every similar walk and jumps somewhere else. A few tries are usually enough.",
    ],
    look: [
      { t: "Nobody tells it which leg is gone", d: "It only measures how fast it's moving. It finds a walk that works without a diagnosis." },
      { t: "One failure teaches it about many walks", d: "On the map, a patch goes dark after a bad try, because walks that use the legs the same way are likely to fail too." },
      { t: "Different injuries, different walks", d: "Repair it and break another leg. It usually settles somewhere else on the map." },
      { t: "There are limits", d: "Break three or four legs. Variety only helps if something in the map still fits." },
    ],
    simple: [
      "The robot is a rigid body on six legs with springy feet and friction, simulated 240 times a second. The falls and limps come from the physics.",
      "The map was trained offline with 900,000 simulated walks. Adaptation runs live in your browser with the paper's method: a Gaussian process with the map as its starting belief.",
      "The paper used a real hexapod and a finer map. Here the healthy and broken robots are both simulated.",
    ],
    papers: [
      { t: "Robots that can adapt like animals", a: "Cully, Clune, Tarapore, Mouret (Nature, 2015)", u: "https://arxiv.org/abs/1407.3501", n: "The method you're watching: a map of behaviours, then intelligent trial and error." },
      { t: "Illuminating search spaces by mapping elites", a: "Mouret, Clune (2015)", u: "https://arxiv.org/abs/1504.04909", n: "MAP-Elites, the algorithm that fills the map." },
    ],
    words: [
      { t: "Quality diversity", d: "Looking for many good answers that differ, instead of one best answer." },
      { t: "Prior", d: "What you believe before you see new evidence. Here, the map." },
      { t: "Gaussian process", d: "A way to update a whole set of beliefs from a few measurements." },
    ],
  },
];

export const getDemo = (slug?: string) => DEMOS.find((d) => d.slug === slug);
