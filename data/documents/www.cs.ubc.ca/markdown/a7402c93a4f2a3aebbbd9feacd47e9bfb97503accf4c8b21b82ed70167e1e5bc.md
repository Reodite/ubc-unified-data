## Grading Scheme

|  |  |
| --- | --- |
| **Class Participation** | **15%** |
| Present at each lecture \(you can miss 3 with no penalty\) | 5% |
| Raise hand throughout term \(28 non\-attendance raises \= 70%\) | 10% |
| **PrairieLearn Quizzes** | **20%** |
| Quiz 0: September 23–27 | 2 hand raises |
| Quiz 1: September 28–October 4 | 10% |
| Quiz 2: October 23–November 1 | 10% |
| **Discussions** | **30%** |
| Engagement grade in each discussion section \(excluding the first week\)\. Includes shadow group engagement: whatever form of engagement is appropriate for the section\. We’ll drop your worst 3 grades and renormalize\. | 20% |
| 5 presentations, including 1 where the student is speaker | 10% |
| **App and System Card** | **35%** |
| Project Pitch: app, system card, presentation and peer reviews | 8% |
| Final submission: app plus system card | 22% |
| Poster design and presentation | 5% |

## Quizzes

Quizzes are held in [ORCA](https://orca.ubc.ca/students/) using [PrairieTest](https://us.prairietest.com/pt/student/course/23682/enroll/493416022132)\. Before you can take these tests, you need to register: [go to Canvas and click PrairieLearn and PrairieTest in the left panel](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/images/canvas-prairielearn-prairietest.png)\.

### Quiz 0

Quiz 0 is ungraded; it’s optional but strongly recommended\. Its purpose is to help you ensure that you know how to book an appointment at ORCA, that you’ve registered correctly in PrairieTest \(which can block your ability to do so\), that you know how to find the testing facility, and that you’re comfortable using it to take a test\. We also ask a few questions about your experience with the course, including your learning, confidence, and overall experience\. Your feedback will help us understand what is working well and where we can improve the course as we move through the term\. Slots are 20 minutes long but most students finish the quiz in under 10 minutes\. We’ll give you participation credit equivalent to two hand raises if you complete the quiz\.

### Quizzes 1 and 2

These cover the first ten lectures’ core content\. They divide lectures equally: Quiz 1 covers Lectures 1\-5; Quiz 2 covers Lectures 6\-10\. Slots are 50 minutes long by default\. In most cases, students offered accommodations through the [UBC Centre for Accessibility](https://students.ubc.ca/about-student-services/centre-for-accessibility/) receive these accommodations directly through ORCA; please see [the details here](https://orca.ubc.ca/students/cfa-accommodations/)\.

### Quiz Format

The quiz contains no long\-answer questions; all of its questions are auto\-graded\. Question types are as follows:

-   Multiple choice with one option correct
-   Multi\-select questions where multiple options could be correct \(partial points will be awarded\)
-   Fill\-in\-the\-blank field that allows for numeric value input within specific tolerances
-   Matching: given a list of statements, select a matching option for each entry from a dropdown list
-   Order blocks: arrange given blocks of code or text

### How to Study

To study for the quiz, you should review all the slides and review all the lecture activities you have performed in class\. You should focus on the concepts rather than memorizing the small details\. The amount of time we spent in class going over a concept is a good rule of thumb for how likely it is to appear on the quiz\. Practice problems \(one set per lecture\) are [available in PrairieTest](https://us.prairielearn.com/pl/course_instance/223924/assessments)\. These will give you an excellent idea of whether you’re prepared for the quiz and will introduce you to all of the question types\. There’s also one practice quiz to give you a sense for the length of an actual quiz\.

## Class Participation Grades

Class participation grades are assessed via Agora, a system that allows students to raise their hands digitally, randomly calls on one student with a raised hand, and records every student who had their hand raised when called upon\. Participation grades have two parts\.

The first is *attendance*\. This portion of the grade is achieved by raising your hand at least once in a lecture\. There are a total of 17 lectures\. We will not grade attendance in the first lecture, to allow late registration and time to set up Agora\. We will furthermore drop three other lectures to allow for occasional absences due to illness, other commitments, etc\. Thus, to compute your grade in this section, we will count the number of lectures in which you raised your hand and divide by 17 \- 3 \- 1 \= 13, and then multiply by 5%\.

The second is *participation*\. Here we’ll count the number of times you raise your hand *over the whole year*, not counting hand raises that were already used to assess your attendance; call this number *h*\. As before, we’ll ignore the first lecture\.

**You can directly control your grade, up to at least 7/10, with a fixed number of hand raises\.** You’ll gain a 0\.25% increase to your participation grade for each of your first 28 hand raises\. For example, you’ll get a participation score of 7/10 if you miss two of the 16 lectures and raise your hand twice for each of the lectures you do attend \(not counting your first attendance raise\)\.

**If you’re in the top\-participating half of the class, you’ll get a grade between 7 and 10 depending on your relative degree of participation\.** If your number of hand raises is below the median \(the bottom half of students in the class\), you’ll get the score just described\. If you’re at or above the median, even if you have raised your hand fewer than 28 times, the following \(more favorable\) grading scheme will apply instead\. The median is taken over the values of *h* of all students at the very end of the term\. A student whose *h* is exactly the median will get 7/10, and the student with the largest *h* will get 10/10\. Everyone in between will get a score between 7 and 10 based on their *rank* in the class: each step up in rank from the median adds the same amount to the participation grade, roughly 6/*n*, where *n* is the number of students in the class\.

**Here’s the version for those who want to know exactly how the computation works\.** All students at or above median participation will receive grades between 7 and 10, spaced evenly by rank, as follows\. Give each student *i* the rank *r*\(*i*\), the number of students whose *h* is no greater than *i*’s\. The most\-participating student has rank *n*, and students tied on *h* all share the highest rank in their tied group, so some ranks belong to no one\. Let *r*\[subscript: med\] be the number of students whose *h* is no greater than the median\. Then *i*’s over\-median participation grade is 7 \+ 3 \* \(*r*\(*i*\) \- *r*\[subscript: med\]\) / \(*n* \- *r*\[subscript: med\]\) out of 10\. A student at the median always gets exactly 7 and the most\-participating student always gets exactly 10; each step in rank between them is worth 3/\(*n* \- *r*\[subscript: med\]\), which is about 6/*n*\.

## Discussions

### Discussion Engagement

You’ll be graded on your degree of engagement in each discussion section\. Grading will be based on a five\-level scale, with points assigned nonlinearly; the [discussion engagement rubric](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/discussion-engagement-rubric.html) describes each level\.

We’ll disregard the first discussion section and drop your worst three grades beyond that point\. We’ll then add your grades up and renormalize to calculate your discussion engagement grade, worth 20% of your total\.

### Presentations

Presentations will be graded using the [presentation rubric](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/presentations-rubric.html): part of each grade is shared by the presenting group and part goes to the individual speaker\. Every student will be required to present at least once \(if not, they’ll get a grade of zero for one of the five presentations\)\. If a student presents twice, they’ll get a bonus: we’ll calculate their presentation grade as 2/3 of their better presentation grade and 1/3 of their worse presentation grade\.

## App and System Card

### Project Pitch

Your project pitch is worth 8% of your grade: 5\.5% for your app and system card, 2% for your in\-class pitch, and 0\.5% for completing your peer reviews\. The [project pitch rubric](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/pitch-rubric.html) gives how your submission and pitch are graded, and how we judge whether a project is viable for group development\. Late presentations are not possible because they happen in\-person in discussion sections\. Late submissions will be accepted at a 20% penalty up to 24h late and at a 40% penalty up to 48h late; beyond that point they will not be accepted unless you receive an [academic concession](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/course-policies.html#academic-concession)\.

### Poster Presentation

In the final discussion section of the term on December 3, your group will present its project in the form of a poster\. This course element will be worth 5%, and will depend both on the quality of the poster itself and its presentation by your group\. The poster grade will be shared across the group, but your presentation grade will be individual\. Posters must be submitted electronically by 11:59 PM on the day before the final discussion section\. Minor edits between submission and in\-person presentation are acceptable, but we reserve the right to grade the submitted version\. The [poster rubric](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/poster-rubric.html) gives the required layout and how the poster and your presentation are graded\.

**Material covered\.** Note that the timing of the course means that our final unit, on AI’s effect on governments \(December 2\), will have been presented only the day before the poster session in your discussion section\. Therefore, posters and presentations will only be expected to cover the course up to the previous lecture \(AI’s effect on corporations; November 25\)\.

**Late submissions\.** Late posters will be accepted at a 20% penalty up to 24h late and at a 40% penalty up to 48h late; beyond that point they will not be accepted unless you receive an [academic concession](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/course-policies.html#academic-concession)\. If you do not attend the final discussion section and hence do not present, you will not receive a grade for either your group’s poster or your own presentation\. You will be able to fix this by booking a 15\-minute personal poster presentation slot with a TA at a mutually workable time\. The latest opportunity for these bookings will be between 8:30 \- 11 AM on December 19, the official “exam time” allocated to our course by the university\. Note however that our course does not have an exam; this slot exists merely to make sure that we know at least one latest possible time that you will be available for make\-up presentations\. We encourage booking earlier than this\.

### Final Submission: App &amp; System Card

About a week after the poster session, your group will make a final submission of your app and system card, worth 22% of your grade\. You are encouraged to use the poster session to get feedback about your project \(if you presented on time\) and make improvements up until the deadline\. Unlike your poster, your final system card is expected to cover the final unit on AI’s effect on governments\. The [final submission rubric](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/final-submission-rubric.html) gives how the system card, the app and your summary of social impact activities are graded\.

We will accept submissions until 11:59 PM on December 10\. Late submissions will be accepted at a 20% penalty up to 24h late and at a 40% penalty up to 48h late; beyond that point they will not be accepted unless you receive an [academic concession](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/course-policies.html#academic-concession)\.

## Default Policy on Late Submissions for Any Graded Course Component

In cases where no late policy is specified above, the default is that late submissions will not be accepted and, if the computer systems used by the course make it possible to submit late regardless, such submissions will receive a grade of 0%\. We reserve the right to publicly announce softenings of this default policy in cases where the course schedule permits us to be more lenient and/or where technical issues present unexpected obstacles to students\. In such cases we may extend deadlines and/or accept late work at a penalty \(e\.g\., 20% per day\)\. If this occurs we will make announcements on Piazza indicating the change as soon as we’re able to do so\. If no such announcement is made, the default policy \(no late submissions accepted\) will apply\. None of this precludes a student’s ability to receive an [academic concession](https://www.cs.ubc.ca/~kevinlb/teaching/ai100%20-%202026-27/course-policies.html#academic-concession)\.