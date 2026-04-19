export interface TriviaQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  category: string;
}

export const triviaQuestions: TriviaQuestion[] = [
  {
    id: 1,
    question: "How many players are in a cricket team?",
    options: ["9", "11", "13", "7"],
    answer: "11",
    category: "Cricket"
  },
  {
    id: 2,
    question: "What does LBW stand for in cricket?",
    options: ["Leg Before Wicket", "Left Back Win", "Long Ball Wide", "Low Bounce Wicket"],
    answer: "Leg Before Wicket",
    category: "Cricket"
  },
  {
    id: 3,
    question: "Which stadium has the largest seating capacity in India?",
    options: ["Eden Gardens", "Wankhede", "Narendra Modi Stadium", "Chepauk"],
    answer: "Narendra Modi Stadium",
    category: "Cricket"
  },
  {
    id: 4,
    question: "How many overs in a T20 cricket match per side?",
    options: ["30", "25", "20", "15"],
    answer: "20",
    category: "Cricket"
  },
  {
    id: 5,
    question: "Which country invented cricket?",
    options: ["Australia", "India", "England", "South Africa"],
    answer: "England",
    category: "Cricket"
  },
  {
    id: 6,
    question: "How many runs is a boundary hit over the rope without bouncing?",
    options: ["4", "6", "5", "3"],
    answer: "6",
    category: "Cricket"
  },
  {
    id: 7,
    question: "What is the term for three wickets in three balls?",
    options: ["Triple", "Turkey", "Hat-trick", "Treble"],
    answer: "Hat-trick",
    category: "Cricket"
  },
  {
    id: 8,
    question: "Which team has won the most IPL titles as of 2024?",
    options: ["CSK", "MI", "KKR", "RCB"],
    answer: "CSK",
    category: "IPL"
  },
  {
    id: 9,
    question: "How long is a football (soccer) match in minutes?",
    options: ["80", "90", "100", "75"],
    answer: "90",
    category: "Football"
  },
  {
    id: 10,
    question: "How many players are on each side in basketball?",
    options: ["6", "4", "5", "7"],
    answer: "5",
    category: "Basketball"
  },
  {
    id: 11,
    question: "What shape is a cricket pitch?",
    options: ["Circle", "Square", "Rectangle", "Oval"],
    answer: "Rectangle",
    category: "Cricket"
  },
  {
    id: 12,
    question: "In football, what is the penalty spot distance from goal?",
    options: ["10 yards", "12 yards", "15 yards", "8 yards"],
    answer: "12 yards",
    category: "Football"
  },
  {
    id: 13,
    question: "How many sets to win a tennis Grand Slam men's final?",
    options: ["2", "4", "3", "5"],
    answer: "3",
    category: "Tennis"
  },
  {
    id: 14,
    question: "What color jersey does India wear in cricket ODIs?",
    options: ["White", "Green", "Blue", "Orange"],
    answer: "Blue",
    category: "Cricket"
  },
  {
    id: 15,
    question: "How many rings are on the Olympic flag?",
    options: ["4", "6", "5", "7"],
    answer: "5",
    category: "General Sports"
  },
  {
    id: 16,
    question: "Which sport uses a shuttlecock?",
    options: ["Squash", "Badminton", "Tennis", "Racquetball"],
    answer: "Badminton",
    category: "Badminton"
  },
  {
    id: 17,
    question: "What is the maximum score per frame in bowling?",
    options: ["10", "20", "30", "15"],
    answer: "30",
    category: "Bowling"
  },
  {
    id: 18,
    question: "How many Grand Slam tournaments are in tennis?",
    options: ["3", "5", "6", "4"],
    answer: "4",
    category: "Tennis"
  },
  {
    id: 19,
    question: "What is the term for a score of zero in tennis?",
    options: ["Nil", "Zero", "Love", "Blank"],
    answer: "Love",
    category: "Tennis"
  },
  {
    id: 20,
    question: "In basketball, how many points is a free throw?",
    options: ["2", "3", "1", "0"],
    answer: "1",
    category: "Basketball"
  }
];
