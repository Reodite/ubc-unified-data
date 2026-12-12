# Computer Vision

## CPSC 425: Winter Term 1 2025 \(Section 102\)

Computer vision, broadly speaking, is a research field aimed to enable computers to process and interpret visual data \(namely in the form of images and video\), as sighted humans can\. It is one of the most exciting areas of research in computing science and among the fastest growing technologies in today’s industry\. This course provides an introduction to the fundamental principles and applications of computer vision, including image formation, sampling and filtering, color analysis, single and multi\-image geometry, feature detection and matching, stereo imaging, motion estimation, segmentation, image classification and object detection\. We’ll study basic methods and application of these concepts to a variety of visual tasks\.

### Teaching Team

|  |  |
| --- | --- |
| Instructors: Kwang Moo Yi \(kmyi@cs\.ubc\.ca |  [https://www\.cs\.ubc\.ca/\~kmyi](https://www.cs.ubc.ca/~kmyi)\), Leonid Sigal \([https://www\.cs\.ubc\.ca/\~lsigal/](https://www.cs.ubc.ca/~lsigal/)\) |

-   Kwang’s office hours: Wednesdays 11:30\-12:30 \(ICCS/CS 115\)

TA: Ailar Mahdizadeh

-   Office hours: Mondays 09:00\-10:00 \(ICCS X141\)

TA: Oliver Oxford

-   Office hours: Tuesdays 14:00\-15:00 \(ICCS/CS X153\)

TA: Bicheng Xu

-   Office hours: Wednesdays 13:00\-14:00 \(ICCS/CS X153\)

TA: Rayat Hossain

-   Office hours: Thursdays 14:00\-15:00 \(ICCS X141\)

TA: Shivam Chandhok

-   Office hours: Fridays 16:00\-17:00 \(ICCS X237\)

### Class meets

-   Hugh Dempster Pavilion \(DMP\) Room 301, 15:00\-16:30 \(Monday and Wednesday\)

### Piazza

[https://piazza\.com/ubc\.ca/winterterm12025/cpsc\_v4251011022025w1 \(sign up\)](https://piazza.com/ubc.ca/winterterm12025/cpsc_v4251011022025w1)

### Prerequisites

MATH 200, MATH 221 and either \(a\) CPSC 221 or \(b\) CPSC 260, EECE 320\.

### Textbook

Recommended but **NOT required**\.

-   [Computer Vision: Algorithms and Applications, 2nd edition, by R\. Szeliski, 2022](https://szeliski.org/Book/)
-   Computer Vision: A Modern Approach, 2nd edition, by D\.A\. Forsyth and J\. Ponce, Pearson, 2012\.
-   [Understanding Deep Learning, Simon J\.D\. Prince, 2023](https://udlbook.github.io/udlbook/)

### Assignments

Assignments are to be done individually by each student\. We will be actively looking for cases of academic misconduct \(see below\)\. We will have zero\-tolerance on any case, and will not make any distinctions between those who helped or those who received help\. And frankly, it’s not worth it\!

| Assignment | Available | Due |
| --- | --- | --- |
| [Assignment 0: Introduction to Python for Computer Vision \(optional\)](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment0.html) | Sep 3 | Sep 10 \(optional\) |
| [Assignment 1: Image Filtering and Hybrid Images](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment1.html) | Sep 11 | Sep 24 |
| [Assignment 2: Scaled Representations, Face Detection and Image Blending](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment2.html) | Sep 29 | Oct 15 |
| [Assignment 3: Texture Synthesis](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment3.html) | Oct 15 | Oct 29 |
| [Assignment 4: RANSAC and Panorama Stitching](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment4.html) | Oct 29 | Nov 15 |
| [Assignment 5: Stereo and Optical Flow](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment5.html) | Nov 15 | Nov 28 |
| [Assignment 6: Deep Learning](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/assignment6.html) | Nov 28 | Dec 5 |

#### Late policy

Every student is allotted three “late days”, which allow assignments to be handed in late without penalty on three days or parts of days during the term\. The purpose of late days is to allow students the flexibility to manage unexpected obstacles to coursework that arise during the course of the term, such as travel, moderate illness, conflicts with other courses, extracurricular obligations, job interviews, etc\. Thus, additional late days will NOT be granted except under truly exceptional circumstances\. If an assignment is submitted late and a student has used up all of her/his late days, 25% will be deducted for every day the assignment is late\. \(e\.g\., an assignment 2 days late and graded out of 100 points will be awarded a maximum of 50 points\.\) How late does something have to be to use up a late day? A day is defined as a 24\-hour block of time beginning at 10 minutes past 11:59pm on the day an assignment is due\. To use a late day, write the number of late days claimed on the first page of your assignment\. Examples: Handing in an assignment at 1am the night assignment is due will use up 1 late day\. Handing in an assignment at 10:15am the morning after it is due similarly consumes one late day\. Handing in an assignment at 10:15am on the following day consumes two late days\.

### Schedule

The exact schedule may change according to course progress\. Notes are from Matthew Brown\.

| Date | Topic \(Slides\) | Description | Reading | Notes |
| --- | --- | --- | --- | --- |
| Sep 3 | [Introduction](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/0_intro_kmyi.pdf) | Introduction to Computer Vision and course logistics |  |  |
| Sep 8 | [Image Formation](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/1_image_formation.pdf) | Light, Reflectance, Cameras and Lenses, Pinhole, Perspective, Orthographic projection | Szeliski 2\.2 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/01_notes.pdf) |
| Sep 10 | [Image Filtering 1](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/2_image_filtering_1.pdf) | Image as a function, Image Transformations, Linear filters, Correlation and Convolution | Szeliski 3\.1\-3\.2 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/02_notes.pdf) |
| Sep 15 | [Image Filtering 2](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/3_image_filtering_2.pdf) | Gaussian, Pillbox filter, Separability, Low Pass / High Pass Filtering | Szeliski 3\.2 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/02_notes.pdf) |
| Sep 17 | [Image Filtering 3](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/4_image_filtering_3.pdf) | Non\-Linear Filters, Bilateral Filters, Speeding up Convolution, Fourier Representation | Szeliski 3\.3 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/05_notes.pdf), Quiz 1 |
| Sep 22 | [Sampling](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/5_sampling.pdf) | Sampling Theory, Bandlimited Signal, Nyquist Rate, Aliasing, Color Filter Arrays, Demosaicing | Szeliski 2\.3 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/06_notes.pdf) |
| Sep 24 | [Template Matching](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/6_template_matching.pdf) | Digital Imaging Pipeline continued, Template Matching, Correlation, Normalised Correlation, SSD | Szeliski 9\.1 \(up\-till 9\.1\.1\) | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/07_notes.pdf) |
| Sep 29 | [Scaled Representations](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/7_scaled_representations.pdf) | Gaussian Pyramid, Laplacian Pyramid, Pyramid Blending, Multi\-Scale Template Matching and Detection | Szeliski 3\.5 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/08_notes.pdf), Quiz 2 |
| Oct 1 | [Edge Detection](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/8_edge_detection.pdf) | Image Derivatives, Edge Filtering, 2D Gradient, Canny Edge Detection, Image Boundaries | Szeliski 7\.2 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/09_notes.pdf) |
| Oct 6 | [Corner Detection](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/9_corner_detection.pdf) | Image Structure, Corner Detection, Autocorrelation, Harris, Scale Selection, DoG | Szeliski 7\.1 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/10_notes.pdf) |
| Oct 8 | [Texture](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/10_texture.pdf) | Texture Representation, Filter Banks, Textons, Non\-Parameteric, Texture Synthesis | Szeliski 10\.5 |  |
| Oct 13 | **Thanksgiving** | **No class** |  |  |
| Oct 15 | Midterm Prep \(See Canvas for slides\) |  |  | Quiz 3 |
| Oct 20 | **Midterm** | In\-class midterm |  |  |
| Oct 22 | [Local Image Features](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/11_correspondences_and_sift.pdf) | Correspondence, Invariance, Geometric, Photometric, SIFT, Object Instance Recognition | Szeliski 7 |  |
| Oct 27 | [Planar Transformation](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/12_planar_transformation_RANSAC.pdf) | 2D Transformations, Similarity, Euclidan, Affine, Homography, Robust Estimation, RANSAC | Szeliski 2\.1, 8\.1 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/13_notes.pdf) |
| Oct 29 | [Hough Transform](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/13_hough.pdf) | Hough Transform, Line Detection, Transformation Space Voting | Szeliski 7\.4 |  |
| Nov 3 | [Stereo](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/14_stereo.pdf) | Epipolar Geometry, Rectification, Disparity, Block Matching, Occlusions, Ordering Constraints | Szeliski | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/14_notes.pdf), Quiz 4 |
| Nov 5 | [Optical Flow](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/15_optical_flow.pdf) | Brightness Constancy, Optical Flow Constraint, Aperture Problem, Lucas\-Kanade, Horn\-Schunck | Szeliski 9\.3 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/15_notes.pdf) |
| Nov 10 | **Midterm Break** | **No class** |  |  |
| Nov 12 | **Midterm Break** | **No class** |  |  |
| Nov 17 | [Visual Classification 1](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/17_classification_1.pdf) | Instance and Category Recognition, Viusal Words, Bag of Words, Support Vector Machines | Szeliski 11\.4, 12\.3\-12\.4, 9\.3, 5\.1\-5\.2 | Quiz 5 |
| Nov 19 | [Visual Classification 2](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/18_classification_2.pdf) | Linear Classification, Nearest Neighbour, Nearest Mean, Bayesian Classifiers, One\-Hot Regression, Regularisation, SGD, Momentum | Szeliski 11\.4, 12\.3\-12\.4, 9\.3, 5\.1\-5\.2 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/18_notes.pdf) |
| Nov 24 | [Neural Networks 1](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/19_neural_networks_1.pdf) | Activation Functions, Softmax, Cross Entropy, Update rules, Perceptron, 2\-layer Net, Gradients, Backpropagation | Szeliski 5\.1\.3, 5\.3\-5\.4 | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/19_notes.pdf) |
| Nov 26 | [Neural Networks 2](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/20_neural_networks_2.pdf) | Linear layer backward pass, Convolutional Neural Networks, Strided convolution, Max Pooling, Deep Learning, AlexNet, VGG |  | [Notes](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/mtbr_notes/20_notes.pdf) |
| Dec 1 | [Neural Networks 3](https://www.cs.ubc.ca/~kmyi/teaching/cpsc425/slides/21_neural_networks_3.pdf) | Weight Initialization, Normalization, Preventing Overfitting |  |  |
| Dec 3 | Final Prep |  |  | Quiz 6 |

### Assessment

The course is evaluated as 10% Quizzes, 40% Assignments, and 50% Exams\. If you miss an item within each component for legitimate reasons \(e\.g\., health reasons, conference travel\) and provide supporting documentation, that item will be waivered, but the overall component weights remain the same to ensure fairness\. For example, if you miss the midterm, the final exam will count for the entire exam component \(50%\) of the course\.

-   Quizzes \(10%\): 6 equally weighted in\-class quizzes via iClicker\.
-   Assignments \(40%\): 6 equally weighted Assignments \(0 is a practice assignment\)
-   Midterm \(15%\): Oct 20
-   Final \(35%\): During exam period \(Instructors have no control over this\)

#### Grade disputes, re\-grading, and grade\-related policies

Despite best efforts, sometimes miss\-grading does happen\. All grade disputes and re\-grading must be brought to instructor’s or TA’s attention within 1 week of the grade being released\. All such requests must be done through a Piazza as a direct post to the instructors\. You must clearly identify the issues and describe why you believe re\-grading is warranted\.

### Academic integrity

The academic enterprise is founded on honesty, civility, and integrity\. As members of this enterprise, all students are expected to know, understand, and follow the university policies and codes of conduct regarding academic integrity\. At the most basic level, this means submitting only original work done by you and acknowledging all sources of information or ideas, and attributing them to others as required\. This also means you should not cheat, copy, or mislead others about what is your work; nor should you help others to do the same\. For example, it is prohibited to: share your past assignments and answers with other students; work with other students on an assignment when an instructor has not expressly given permission; or spread information through word of mouth, social media, or other channels that subverts the fair evaluation of a class exercise, or assessment\. Violations of academic integrity \(i\.e\., misconduct\) lead to the breakdown of the academic enterprise, and therefore serious consequences arise and harsh sanctions are imposed\. For example, incidences of plagiarism or cheating may result in a mark of zero on the assignment or exam and more serious consequences may apply if the matter is referred to the President’s Advisory Committee on Student Discipline\. Careful records are kept in order to monitor and prevent recurrences\.

### Diversity and Equity

UBC is trying in earnest to [encourage diversity](https://students.ubc.ca/campus-life/equity-diversity-inclusion-resources) and [alleviate biases and inequities](https://equity.ubc.ca/) to which some members of its community are subjected; this includes, for example, UBC’s [Indian Residential School History and Dialogue Center](https://indigenous.ubc.ca/indigenous-engagement/featured-initiatives/indian-residential-school-centre/), and well as the Computer Science Department’s various programs described on its [Diversity in CS](https://www.cs.ubc.ca/diversity) webpage\. I try to act reasonably free of bias; for example, I do not view sexual orientation or gender as set in stone from birth or as classified by some fixed, finite set of choices; I try to use language accordingly\. I will undoubtedly goof upon occasion, and I welcome feedback on these and related matters\.

### Student support

UBC provides resources to support student learning and to maintain healthy lifestyles but recognizes that sometimes crises arise and so there are additional resources to access including those for survivors of sexual violence\. UBC values respect for the person and ideas of all members of the academic community\. Harassment and discrimination are not tolerated nor is suppression of academic freedom\. UBC provides appropriate accommodation for students with disabilities and for religious and cultural observances\. UBC values academic honesty and students are expected to acknowledge the ideas generated by others and to uphold the highest academic standards in all of their actions\. Details of the policies and how to access support are available here: [https://senate\.ubc\.ca/policies\-resources\-support\-student\-success](https://senate.ubc.ca/policies-resources-support-student-success)

### Weather Contingency Plan for Class Sessions, Quizzes, and Exams

In\-person, on campus activities may need to be cancelled due to issues such as weather conditions \(e\.g\., snow\)\. The most up\-to\-date information about cancellations will be posted on [ubc\.ca](https://ubc.ca/)\. Please check [ubc\.ca](https://ubc.ca/) often during times when an extreme weather event could disrupt our course activities\. If in\-person classes or exams are cancelled, the following contingency plans will take effect\. The uncertainty that comes with extreme weather events can be stressful\. Rest assured I will be flexible with assignment deadlines and communicate with you as early as I can\. I will try to communicate with you about weather\-related class cancellations through Canvas announcements\. Here is what you can expect in the event an in\-person class session, quiz, or exam is cancelled:

-   If in\-person activities are cancelled due to weather or other environmental conditions, class will be held online\. The Zoom link will be posted on Canvas\. For those unable to participate in an online class on short notice, I will provide a lecture recording that is posted to Canvas\.
    
-   If weather impacts the midterm, it will be dropped and the weight will be redistributed to other course components and the course total will be computed without the midterm component\.
    
-   If you are registered to write exams at the Centre for Accessibility, I encourage you to reach out to your CFA advisor well in advance to discuss the weather contingency plan for this course\.
    
-   If you have any questions or concerns about this weather contingency plan, please come talk to me\. Discussing any issues prior to the cancellation is helpful so we can work out a plan in advance\.
    

© 2021 Kwang Moo Yi @ UBC\.  
Site adapted from [here](http://www.allanlab.org/); copy and modify it for your own use\.

Contact:  
X210, ICICS/CS Building, 201\-2366 Main Mall, University of British Columbia  
Vancouver, B\.C\. V6T 1Z4  
Canada \([Maps](https://goo.gl/maps/fP3vgMB1UUp)\)