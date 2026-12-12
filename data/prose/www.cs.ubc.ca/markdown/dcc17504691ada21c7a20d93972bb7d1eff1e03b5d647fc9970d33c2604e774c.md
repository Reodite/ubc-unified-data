# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S3\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S3\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S3\.SS2\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS2.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 9\.3\.1 Decision Networks

A decision network \(also called an influence diagram\) is a graphical representation of a finite sequential decision problem\. Decision networks extend belief networks to include decision variables and utility\. A decision network extends the [single\-stage decision network](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S2.SS1.html "9.2.1 Single-Stage Decision Networks ‣ 9.2 One-Off Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") to allow for sequential decisions, and allows both chance nodes and decision nodes to be parents of decision nodes\.

In particular, a decision network is a directed acyclic graph \(DAG\) with chance nodes \(drawn as ovals\), decision nodes \(drawn as rectangles\), and a utility node \(drawn as a diamond\)\. The meaning of the arcs is:

-   •
    
    Arcs coming into decision nodes represent the information that will be available when the decision is made\.
    
-   •
    
    Arcs coming into chance nodes represent probabilistic dependence\.
    
-   •
    
    Arcs coming into the utility node represent what the utility depends on\.
    

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x435.png)

Figure 9\.9: Decision network for decision of whether to take an umbrella

###### Example 9\.13\.

[Figure 9\.9](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS1.html#Ch9.F9 "Figure 9.9 ‣ 9.3.1 Decision Networks ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") shows a simple decision network for a decision of whether the agent should take an umbrella when it goes out\. The agent’s utility depends on the weather and whether it takes an umbrella\. The agent does not get to observe the weather; it only observes the forecast\. The forecast probabilistically depends on the weather\.

As part of this network, the designer must specify the domain for each random variable and the domain for each decision variable\. Suppose the random variable W⁢e⁢a⁢t⁢h⁢e⁢r has domain \{n⁢o⁢r⁢a⁢i⁢n,r⁢a⁢i⁢n\}, the random variable F⁢o⁢r⁢e⁢c⁢a⁢s⁢t has domain \{s⁢u⁢n⁢n⁢y,r⁢a⁢i⁢n⁢y,c⁢l⁢o⁢u⁢d⁢y\}, and the decision variable U⁢m⁢b⁢r⁢e⁢l⁢l⁢a has domain \{t⁢a⁢k⁢e⁢\_⁢i⁢t,l⁢e⁢a⁢v⁢e⁢\_⁢i⁢t\}\. There is no domain associated with the utility node\. The designer also must specify the probability of the random variables given their parents\. Suppose P⁢\(W⁢e⁢a⁢t⁢h⁢e⁢r\) is defined by

|  |  |  |
| --- | --- | --- |
|  | P\(Weather\=rain\)\=0\.3\. |  |

P⁢\(F⁢o⁢r⁢e⁢c⁢a⁢s⁢t∣W⁢e⁢a⁢t⁢h⁢e⁢r\) is given by

| W⁢e⁢a⁢t⁢h⁢e⁢r | F⁢o⁢r⁢e⁢c⁢a⁢s⁢t | Probability |
| --- | --- | --- |
| n⁢o⁢r⁢a⁢i⁢n | s⁢u⁢n⁢n⁢y | 0\.7 |
| n⁢o⁢r⁢a⁢i⁢n | c⁢l⁢o⁢u⁢d⁢y | 0\.2 |
| n⁢o⁢r⁢a⁢i⁢n | r⁢a⁢i⁢n⁢y | 0\.1 |
| r⁢a⁢i⁢n | s⁢u⁢n⁢n⁢y | 0\.15 |
| r⁢a⁢i⁢n | c⁢l⁢o⁢u⁢d⁢y | 0\.25 |
| r⁢a⁢i⁢n | r⁢a⁢i⁢n⁢y | 0\.6 |

Suppose the utility function, u⁢\(W⁢e⁢a⁢t⁢h⁢e⁢r,U⁢m⁢b⁢r⁢e⁢l⁢l⁢a\), is

| W⁢e⁢a⁢t⁢h⁢e⁢r | U⁢m⁢b⁢r⁢e⁢l⁢l⁢a | U⁢t⁢i⁢l⁢i⁢t⁢y |
| --- | --- | --- |
| n⁢o⁢r⁢a⁢i⁢n | t⁢a⁢k⁢e⁢\_⁢i⁢t | 20 |
| n⁢o⁢r⁢a⁢i⁢n | l⁢e⁢a⁢v⁢e⁢\_⁢i⁢t | 100 |
| r⁢a⁢i⁢n | t⁢a⁢k⁢e⁢\_⁢i⁢t | 70 |
| r⁢a⁢i⁢n | l⁢e⁢a⁢v⁢e⁢\_⁢i⁢t | 0 |

There is no table specified for the U⁢m⁢b⁢r⁢e⁢l⁢l⁢a decision variable\. It is the task of the planner to determine which value of U⁢m⁢b⁢r⁢e⁢l⁢l⁢a to select, as a function of the forecast\.

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x436.png)

Figure 9\.10: Decision network for idealized test\-treat diagnosis scenario

###### Example 9\.14\.

[Figure 9\.10](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS1.html#Ch9.F10 "Figure 9.10 ‣ 9.3.1 Decision Networks ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") shows a decision network that represents the idealized diagnosis scenario of [Example 9\.12](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.html#Ch9.Thmciexamplered12 "Example 9.12. ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The symptoms depend on the disease\. What test to perform is decided based on the symptoms\. The test result depends on the disease and the test performed\. The treatment decision is based on the symptoms, the test performed, and the test result\. The outcome depends on the disease and the treatment\. The utility depends on the costs of the test and on the outcome\.

The outcome does not depend on the test, but only on the disease and the treatment, so the test presumably does not have side effects\. The treatment does not directly affect the utility; any cost of the treatment can be incorporated into the outcome\. The utility needs to depend on the test unless all tests cost the same amount\.

The diagnostic assistant that is deciding on the tests and the treatments never actually finds out what disease the patient has, unless the test result is definitive, which it, typically, is not\.

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x437.png)

Figure 9\.11: Decision network for the fire alarm decision problem

###### Example 9\.15\.

[Figure 9\.11](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS1.html#Ch9.F11 "Figure 9.11 ‣ 9.3.1 Decision Networks ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") gives a decision network that is an extension of the belief network of [Figure 8\.3](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S3.SS2.html#Ch8.F3 "Figure 8.3 ‣ Example 8.15. ‣ 8.3.2 Constructing Belief Networks ‣ 8.3 Belief Networks ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The agent can receive a report of people leaving a building and has to decide whether or not to call the fire department\. Before calling, the agent can check for smoke, but this has some cost associated with it\. The utility depends on whether it calls, whether there is a fire, and the cost associated with checking for smoke\.

In this sequential decision problem, there are two decisions to be made\. First, the agent must decide whether to check for smoke\. The information that will be available when it makes this decision is whether there is a report of people leaving the building\. Second, the agent must decide whether or not to call the fire department\. When making this decision, the agent will know whether there was a report, whether it checked for smoke, and whether it can see smoke\. Assume that all of the variables are binary\.

The information necessary for the decision network includes the conditional probabilities of the belief network and

-   •
    
    P⁢\(S⁢e⁢e⁢\_⁢s⁢m⁢o⁢k⁢e∣S⁢m⁢o⁢k⁢e,C⁢h⁢e⁢c⁢k⁢\_⁢s⁢m⁢o⁢k⁢e\); how seeing smoke depends on whether the agent looks for smoke and whether there is smoke\. Assume that the agent has a perfect sensor for smoke\. It will see smoke if and only if it looks for smoke and there is smoke\. See [Exercise 9](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S8.html#I1.i9 "item 9 ‣ 9.8 Exercises ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.
    
-   •
    
    u⁢\(C⁢h⁢e⁢c⁢k⁢\_⁢s⁢m⁢o⁢k⁢e,F⁢i⁢r⁢e,C⁢a⁢l⁢l\); how the utility depends on whether the agent checks for smoke, whether there is a fire, and whether the fire department is called\. [Figure 9\.12](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS1.html#Ch9.F12 "Figure 9.12 ‣ 2nd item ‣ Example 9.15. ‣ 9.3.1 Decision Networks ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") provides this utility information\.
    
    | C⁢h⁢e⁢c⁢k⁢\_⁢s⁢m⁢o⁢k⁢e | F⁢i⁢r⁢e | C⁢a⁢l⁢l | U⁢t⁢i⁢l⁢i⁢t⁢y |
    | --- | --- | --- | --- |
    | y⁢e⁢s | t⁢r⁢u⁢e | y⁢e⁢s | \-220 |
    | y⁢e⁢s | t⁢r⁢u⁢e | n⁢o | \-5020 |
    | y⁢e⁢s | f⁢a⁢l⁢s⁢e | y⁢e⁢s | \-220 |
    | y⁢e⁢s | f⁢a⁢l⁢s⁢e | n⁢o | \-20 |
    | n⁢o | t⁢r⁢u⁢e | y⁢e⁢s | \-200 |
    | n⁢o | t⁢r⁢u⁢e | n⁢o | \-5000 |
    | n⁢o | f⁢a⁢l⁢s⁢e | y⁢e⁢s | \-200 |
    | n⁢o | f⁢a⁢l⁢s⁢e | n⁢o | 0 |
    
    Figure 9\.12: Utility for fire alarm decision network
    
    This utility function expresses the cost structure that calling has a cost of 200, checking has a cost of 20, but not calling when there is a fire has a cost of 5000\. The utility is the negative of the cost\.
    

A no\-forgetting agent is an agent whose decisions are totally ordered in time, and the agent remembers its previous decisions and any information that was available to a previous decision\.

A no\-forgetting decision network is a decision network in which the decision nodes are totally ordered and, if decision node Di is before Dj in the total ordering, then Di is a parent of Dj, and any parent of Di is also a parent of Dj\.

Thus, any information available to Di is available to any subsequent decision, and the action chosen for decision Di is part of the information available for subsequent decisions\. The no\-forgetting condition is sufficient to make sure that the following definitions make sense and that the following algorithms work\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.