# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/%7Epoole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch6\.S3\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S3.html)[Previous](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch6\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.html)[Up](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch6\.S4\.SS1\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S4.SS1.html)[Next](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/%7Epoole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 6\.4 Planning as a CSP

[Dimensions:](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch1.S5.SS10.html#Ch1.F6 "Figure 1.6 ‣ 1.5.10 Interaction of the Dimensions ‣ 1.5 Agent Design Space ‣ Chapter 1 Artificial Intelligence and Agents ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") flat, features, finite horizon, fully observable, deterministic, goal directed, non\-learning, single agent, offline, perfect rationality

In forward planning, the search is constrained by the initial state and only uses the goal as a stopping criterion and as a source for heuristics\. In regression planning, the search is constrained by the goal and only uses the start state as a stopping criterion and as a source for heuristics\. By converting the problem to a constraint satisfaction problem \(CSP\), the initial state can be used to prune what is not reachable and the goal to prune what is not useful\. The CSP will be defined for a finite number of steps; the number of steps can be adjusted to find the shortest plan\. One of the CSP methods from [Chapter 4](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch4.html "Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") can then be used to solve the CSP and thus find a plan\.

To construct a CSP from a planning problem, first choose a fixed planning horizon, which is the number of time steps over which to plan\. Suppose the horizon is k\. The CSP has the following variables:

-   •
    
    a state variable for each feature and each time from 0 to k\. If there are n features for a horizon of k, there are n\*\(k\+1\) state variables\. The domain of the state variable is the domain of the corresponding feature\.
    
-   •
    
    an action variable, A⁢c⁢t⁢i⁢o⁢nt, for each time t in the range 0 to k\-1\. The domain of A⁢c⁢t⁢i⁢o⁢nt is the set of all possible actions\. The value of A⁢c⁢t⁢i⁢o⁢nt represents the action that takes the agent from the state at time t to the state at time t\+1\.
    

There are several types of constraints:

-   •
    
    A precondition constraint between a state variable at time t and the variable A⁢c⁢t⁢i⁢o⁢nt constrains what actions are legal at time t\.
    
-   •
    
    An effect constraint between A⁢c⁢t⁢i⁢o⁢nt and a state variable at time t\+1 constrains the values of a state variable that is a direct effect of the action\.
    
-   •
    
    A frame constraint among a state variable at time t, the variable A⁢c⁢t⁢i⁢o⁢nt, and the corresponding state variable at time t\+1 specifies when the variable that does not change as a result of an action has the same value before and after the action\.
    
-   •
    
    An initial\-state constraint constrains a variable on the initial state \(at time 0\)\. The initial state is represented as a set of domain constraints on the state variables at time 0\.
    
-   •
    
    A goal constraint constrains the final state to be a state that satisfies the achievement goal\. These are domain constraints on the variables that appear in the goal\.
    
-   •
    
    A state constraint is a constraint among variables at the same time step\. These can include physical constraints on the state or can ensure that states that violate [maintenance goals](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S1.SS4.html#Ch6.S1.I11.i2 "2nd item ‣ 6.1.4 Initial States and Goals ‣ 6.1 Representing States, Actions, and Goals ‣ Chapter 6 Planning with Certainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") are forbidden\. This is extra knowledge beyond the power of the feature\-based or STRIPS representations of the action\.
    

The STRIPS representation gives precondition, effect and frame constraints for each time t as follows:

-   •
    
    For each V⁢a⁢r\=v in the precondition of action A, there is a precondition constraint
    
    |  |  |  |
    | --- | --- | --- |
    |  | V⁢a⁢rt\=v←A⁢c⁢t⁢i⁢o⁢nt\=A |  |
    
    that specifies that if the action is to be A, V⁢a⁢rt must have value v immediately before\. This constraint is violated when A⁢c⁢t⁢i⁢o⁢nt\=A and V⁢a⁢rt≠v, and thus is is equivalent to ¬⁡\(V⁢a⁢rt≠v∧A⁢c⁢t⁢i⁢o⁢nt\=A\)\.
    
-   •
    
    For each V⁢a⁢r\=v in the effect of action A, there is an effect constraint
    
    |  |  |  |
    | --- | --- | --- |
    |  | V⁢a⁢rt\+1\=v←A⁢c⁢t⁢i⁢o⁢nt\=A |  |
    
    which is violated when V⁢a⁢rt\+1≠v∧A⁢c⁢t⁢i⁢o⁢nt\=A, and thus is equivalent to ¬⁡\(V⁢a⁢rt\+1≠v∧A⁢c⁢t⁢i⁢o⁢nt\=A\)\.
    
-   •
    
    For each V⁢a⁢r, there is a frame constraint, where A⁢s is the set of actions that include V⁢a⁢r in the effect of the action:
    
    |  |  |  |
    | --- | --- | --- |
    |  | V⁢a⁢rt\+1\=V⁢a⁢rt←A⁢c⁢t⁢i⁢o⁢nt∉A⁢s |  |
    
    which specifies that the feature V⁢a⁢r has the same value before and after any action that does not affect V⁢a⁢r\.
    

[Image](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/x390.png)

|  |
| --- |
| R⁢L⁢o⁢ci – Rob’s location R⁢H⁢Ci – Rob has coffee S⁢W⁢Ci – Sam wants coffee M⁢Wi – Mail is waiting R⁢H⁢Mi – Rob has mail A⁢c⁢t⁢i⁢o⁢ni – Rob’s action |

Figure 6\.4: The delivery robot CSP planner for a planning horizon of k\=2

###### Example 6\.13\.

[Figure 6\.4](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S4.html#Ch6.F4 "Figure 6.4 ‣ 6.4 Planning as a CSP ‣ Chapter 6 Planning with Certainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") shows a CSP representation of the delivery robot example, with a planning horizon of k\=2\. There are three copies of the state variables: one at time 0, the initial state; one at time 1; and one at time 2, the final state\. There are action variables for times 0 and 1\.

Precondition constraints: The constraints to the left of the action variable for each time are the precondition constraints\. There is a separate constraint for each element of the precondition of the action\.

The precondition for the action deliver coffee, d⁢c, is \{R⁢L⁢o⁢c\=o⁢f⁢f,r⁢h⁢c\}; the robot has to be in the office and it must have coffee\. Thus there are two precondition constraints for delivers coffee:

|  |  |  |
| --- | --- | --- |
|  | R⁢L⁢o⁢ct\=o⁢f⁢f⁢i⁢c⁢e←A⁢c⁢t⁢i⁢o⁢nt\=d⁢c |  |
|  | R⁢H⁢Ct\=t⁢r⁢u⁢e←A⁢c⁢t⁢i⁢o⁢nt\=d⁢c |  |

Effect constraints: The effect of delivering coffee \(d⁢c\) is \{¬⁢r⁢h⁢c,¬⁢s⁢w⁢c\}\. Therefore there are two effect constraints

|  |  |  |
| --- | --- | --- |
|  | R⁢H⁢Ct\+1\=f⁢a⁢l⁢s⁢e←A⁢c⁢t⁢i⁢o⁢nt\=d⁢c |  |
|  | S⁢W⁢Ct\+1\=f⁢a⁢l⁢s⁢e←A⁢c⁢t⁢i⁢o⁢nt\=d⁢c |  |

Frame constraints: Rob has mail \(r⁢h⁢m\) is not one of the effects of delivering coffee \(d⁢c\)\. Thus there is a frame constraint

|  |  |  |
| --- | --- | --- |
|  | R⁢H⁢Mt\+1\=R⁢H⁢Mt←A⁢c⁢tt\=d⁢c |  |

which is violated when R⁢H⁢Mt\+1≠R⁢H⁢Mt∧A⁢c⁢tt\=d⁢c\.

###### Example 6\.14\.

Consider finding a plan to get Sam coffee, where initially, Sam wants coffee but the robot does not have coffee\. This can be represented as initial\-state constraints: S⁢W⁢C0\=t⁢r⁢u⁢e and R⁢H⁢C0\=f⁢a⁢l⁢s⁢e\.

With a planning horizon of 2, the goal is represented as the domain constraint S⁢W⁢C2\=f⁢a⁢l⁢s⁢e, and there is no solution\.

With a planning horizon of 3, the goal is represented as the domain constraint S⁢W⁢C3\=f⁢a⁢l⁢s⁢e\. This has many solutions, all with R⁢L⁢o⁢c0\=c⁢s \(the robot has to start in the coffee shop\), A⁢c⁢t⁢i⁢o⁢n0\=p⁢u⁢c \(the robot has to pick up coffee initially\), A⁢c⁢t⁢i⁢o⁢n1\=m⁢c \(the robot has to move to the office\), and A⁢c⁢t⁢i⁢o⁢n2\=d⁢c \(the robot has to deliver coffee at time 2\)\.

The CSP representation assumes a fixed planning horizon \(i\.e\., a fixed number of steps\)\. To find a plan over any number of steps, the algorithm can be run for a horizon of k\=0, 1, 2,…until a solution is found\. For the stochastic local search algorithm, it is possible to search multiple horizons at once, searching for all horizons, k from 0 to n, and allowing n to vary slowly\. When solving the CSP using arc consistency and domain splitting, it is sometimes possible to determine that trying a longer plan will not help\. That is, by analyzing why no solution exists for a horizon of n steps, it may be possible to show that there can be no plan for any length greater than n\. This will enable the planner to halt when there is no plan\. See [Exercise 11](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S8.html#I3.i11 "item 11 ‣ 6.8 Exercises ‣ Chapter 6 Planning with Certainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

-   [6\.4\.1 Action Features](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch6.S4.SS1.html "6.4.1 Action Features ‣ 6.4 Planning as a CSP ‣ Chapter 6 Planning with Certainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.