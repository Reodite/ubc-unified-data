# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/%7Epoole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch12\.S9\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S9.html)[Previous](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch12\.S9\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S9.html)[Up](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch12\.S10\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S10.html)[Next](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/%7Epoole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 12\.9\.1 SARSA with Linear Function Approximation

SARSA with Linear Function Approximation, SARSA\_LFA, uses a linear function of features to approximate the Q\-function\. This algorithm uses the on\-policy method SARSA, because the agent’s experiences sample the reward from the policy the agent is actually following, rather than sampling from an optimum policy\.

SARSA\_LFA uses features of both the state and the action\. Suppose F1,…,Fn are numerical features of the state and the action\. Thus, Fi⁢\(s,a\) provides the value for the ith feature for state s and action a\. These features can be binary, with domain \{0,1\}, or other numerical features\. These features will be used to represent the linear Q\-function:

|  |  |  |
| --- | --- | --- |
|  | Qw¯⁢\(s,a\)\=w0\+w1⁢F1⁢\(s,a\)\+…\+wn⁢Fn⁢\(s,a\) |  |

for some tuple of weights, w¯\=⟨w0,w1,…,wn⟩ that have to be learned\. Assume that there is an extra feature F0⁢\(s,a\) whose value is always 1, so that w0 is not a special case\.

###### Example 12\.6\.

Consider the grid game of [Example 12\.2](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S1.html#Ch12.Thmciexamplered2 "Example 12.2. ‣ 12.1 Reinforcement Learning Problem ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. From understanding the domain, and not just treating it as a black box, some possible features that can be computed and might be useful are:

-   •
    
    F1⁢\(s,a\) has value 1 if action a would most likely take the agent from state s into a location where a monster could appear and has value 0 otherwise\.
    
-   •
    
    F2⁢\(s,a\) has value 1 if action a would most likely take the agent into a wall and has value 0 otherwise\.
    
-   •
    
    F3⁢\(s,a\) has value 1 if step a would most likely take the agent toward a prize\.
    
-   •
    
    F4⁢\(s,a\) has value 1 if the agent is damaged in state s and action a takes it toward the repair station\.
    
-   •
    
    F5⁢\(s,a\) has value 1 if the agent is damaged and action a would most likely take the agent into a location where a monster could appear and has value 0 otherwise\. That is, it is the same as F1⁢\(s,a\) but is only applicable when the agent is damaged\.
    
-   •
    
    F6⁢\(s,a\) has value 1 if the agent is damaged in state s and has value 0 otherwise\.
    
-   •
    
    F7⁢\(s,a\) has value 1 if the agent is not damaged in state s and has value 0 otherwise\.
    
-   •
    
    F8⁢\(s,a\) has value 1 if the agent is damaged and there is a prize ahead in direction a\.
    
-   •
    
    F9⁢\(s,a\) has value 1 if the agent is not damaged and there is a prize ahead in direction a\.
    
-   •
    
    F10⁢\(s,a\) has the value of the x\-value in state s if there is a prize at location P0 in state s\. That is, it is the distance from the left wall if there is a prize at location P0\.
    
-   •
    
    F11⁢\(s,a\) has the value 4\-x, where x is the horizontal position in state s if there is a prize at location P0 in state s\. That is, it is the distance from the right wall if there is a prize at location P0\.
    
-   •
    
    F12⁢\(s,a\) to F29⁢\(s,a\) are like F10 and F11 for different combinations of the prize location and the distance from each of the four walls\. For the case where the prize is at location P0, the y\-distance could take into account the wall\.
    

An example linear function is

|  |  |  |  |
| --- | --- | --- | --- |
|  |  | Q⁢\(s,a\) |  |
|  | \= | 2\.0\-1\.0\*F1⁢\(s,a\)\-0\.4\*F2⁢\(s,a\)\-1\.3\*F3⁢\(s,a\) |  |
|  |  | \-0\.5\*F4⁢\(s,a\)\-1\.2\*F5⁢\(s,a\)\-1\.6\*F6⁢\(s,a\)\+3\.5\*F7⁢\(s,a\) |  |
|  |  | \+0\.6\*F8⁢\(s,a\)\+0\.6\*F9⁢\(s,a\)\-0\.0\*F10⁢\(s,a\)\+1\.0\*F11⁢\(s,a\)\+⋯\. |  |

These are the learned values \(to one decimal place\) for one run of S⁢A⁢R⁢S⁢A⁢\_⁢L⁢F⁢A algorithm in [Figure 12\.7](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S9.SS1.html#Ch12.F7 "Figure 12.7 ‣ 12.9.1 SARSA with Linear Function Approximation ‣ 12.9 Reinforcement Learning with Features ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

An experience in SARSA of the form ⟨s,a,r,s′,a′⟩ \(the agent was in state s, did action a, and received reward r and ended up in state s′, in which it decided to do action a′\) provides the new estimate of r\+γ⁢Q⁢\(s′,a′\) to update Q⁢\(s,a\)\. This experience can be used as a data point for [linear regression](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch7.S3.SS2.html "7.3.2 Linear Regression and Classification ‣ 7.3 Basic Models for Supervised Learning ‣ Chapter 7 Supervised Machine Learning ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Let δ\=r\+γ⁢Q⁢\(s′,a′\)\-Q⁢\(s,a\)\. Using [Equation 7\.3](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch7.S3.SS2.html#Ch7.E3 "(7.3) ‣ 7.3.2 Linear Regression and Classification ‣ 7.3 Basic Models for Supervised Learning ‣ Chapter 7 Supervised Machine Learning ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), weight wi is updated by

|  |  |  |
| --- | --- | --- |
|  | wi:\=⁢wi\+η\*δ\*Fi⁢\(s,a\)\. |  |

This update can then be incorporated into SARSA, giving the algorithm shown in [Figure 12\.7](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S9.SS1.html#Ch12.F7 "Figure 12.7 ‣ 12.9.1 SARSA with Linear Function Approximation ‣ 12.9 Reinforcement Learning with Features ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

1: controller SARSA\_LFA\(F¯,γ,η\)

2:      Inputs

3:          F¯\=⟨F1,…,Fn⟩: a set of features\. Define F0⁢\(s,a\)\=1\.

4:          γ∈\[0,1\]: discount factor

5:          η&gt;0: step size for gradient descent      

6:      Local

7:          weights w¯\=⟨w0,…,wn⟩, initialized arbitrarily      

8:      observe current state s

9:      select action a

10:      repeat

11:          d⁢o⁢\(a\)

12:          observe reward r and state s′

13:          select action a′ \(using a policy based on Qw¯\)

14:          δ:\=⁢r\+γ\*Qw¯⁢\(s′,a′\)\-Qw¯⁢\(s,a\)

15:          for i\=0 to n do

16:               wi:\=⁢wi\+η\*δ\*Fi⁢\(s,a\)          

17:          s:\=⁢s′

18:          a:\=⁢a′

19:      until termination

Figure 12\.7: SARSA with linear function approximation

Although this program is simple to implement, feature engineering – choosing what features to include – is non\-trivial\. The linear function must not only convey the best action to carry out, it must also convey the information about what future states are useful\.

###### Example 12\.7\.

On the AIspace website, there is an open\-source implementation of this algorithm for the game of [Example 12\.2](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S1.html#Ch12.Thmciexamplered2 "Example 12.2. ‣ 12.1 Reinforcement Learning Problem ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") with the features of [Example 12\.6](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S9.SS1.html#Ch12.Thmciexamplered6 "Example 12.6. ‣ 12.9.1 SARSA with Linear Function Approximation ‣ 12.9 Reinforcement Learning with Features ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Try stepping through the algorithm for individual steps, trying to understand how each step updates each parameter\. Now run it for a number of steps\. Consider the performance using the evaluation measures of [Section 12\.6](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S6.html "12.6 Evaluating Reinforcement Learning Algorithms ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Try to make sense of the values of the parameters learned\.

Many variations of this algorithm exist:

-   •
    
    This algorithm tends to overfit to current experiences, and to forget about old experiences, so that when it goes back to a part of the state\-space it has not visited recently, it will have to relearn\. One modification is to remember old experiences \(⟨s,a,r,s⟩ tuples\) and to carry out some steps of action replay, by doing some weight updates based on random previous experiences\. Updating the weights requires the use of the next action a′, which should be chosen according to the current policy, not the policy that was under effect when the experience occurred\. If memory becomes an issue, some of the old experiences can be discarded\.
    
-   •
    
    Different function approximations, such as a decision tree with a linear function at the leaves, could be used\.
    
-   •
    
    A common variant is to have a separate function for each action\. This is equivalent to the Q\-function approximated by a decision tree that splits on actions and then has a linear function\. It is also possible to split on other features\.
    
-   •
    
    A linear function approximation can also be combined with other methods such as Q\-learning, or model\-based methods\.
    
-   •
    
    In deep reinforcement learning, a [deep learner](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch7.S5.html "7.5 Neural Networks and Deep Learning ‣ Chapter 7 Supervised Machine Learning ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") is used instead of the linear function approximation\. This means that the features do not need to be engineered, but can be learned\. Deep learning requires a large amount of data, and many iterations to learn, and can be sensitive to the architecture provided\. A way to handle overfitting, such a [regularization](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch7.S4.SS2.html "7.4.2 Regularization ‣ 7.4 Overfitting ‣ Chapter 7 Supervised Machine Learning ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), is also required\.
    

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.