# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.SS4\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS4.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S6\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S6.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 9\.5\.5 Partially Observable Decision Processes

[Dimensions:](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch1.S5.SS10.html#Ch1.F6 "Figure 1.6 ‣ 1.5.10 Interaction of the Dimensions ‣ 1.5 Agent Design Space ‣ Chapter 1 Artificial Intelligence and Agents ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") flat, states, infinite horizon, partially observable, stochastic, utility, non\-learning, single agent, offline, perfect rationality

A partially observable Markov decision process \(POMDP\) is a combination of an [MDP](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html "9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") and a [hidden Markov model](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S5.SS2.html "8.5.2 Hidden Markov Models ‣ 8.5 Sequential Probability Models ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Instead of the state being observable, there are partial and/or noisy observations of the state that the agent gets to observe before it has to act\.

A POMDP consists of

-   •
    
    S, a set of states of the world
    
-   •
    
    A, a set of actions
    
-   •
    
    O, a set of possible observations
    
-   •
    
    P⁢\(S0\), which gives the probability distribution of the starting state
    
-   •
    
    P⁢\(S′∣S,A\), which specifies the dynamics – the probability of getting to state S′ by doing action A from state S
    
-   •
    
    R⁢\(S,A,S′\), which gives the expected reward of starting in state S, doing action A, and transitioning to state S′, and
    
-   •
    
    P⁢\(O∣S\), which gives the probability of observing O given the state is S\.
    

A finite part of a POMDP can be depicted using the decision diagram as in [Figure 9\.22](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS5.html#Ch9.F22 "Figure 9.22 ‣ 9.5.5 Partially Observable Decision Processes ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x443.png)

Figure 9\.22: A POMDP as a dynamic decision network

There are three main ways to approach the problem of computing the optimal policy for a POMDP:

-   •
    
    Solve the associated dynamic decision network using variable elimination for decision networks \([Figure 9\.13](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S3.SS3.html#Ch9.F13 "Figure 9.13 ‣ 9.3.3 Variable Elimination for Decision Networks ‣ 9.3 Sequential Decisions ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), extended to include discounted rewards\)\. The policy created is a function of the [history of the agent](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch2.S2.SS1.html "2.2.1 The Agent Function ‣ 2.2 Agent Systems ‣ Chapter 2 Agent Architectures and Hierarchical Control ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The problem with this approach is that the history is unbounded, and the size of a policy is exponential in the length of the history\. This only works when the history is short or is deliberately cut short\.
    
-   •
    
    Make the policy a function of the belief state – a probability distribution over the states\. Maintaining the belief state is the problem of [filtering](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S5.SS2.html "8.5.2 Hidden Markov Models ‣ 8.5 Sequential Probability Models ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The problem with this approach is that, with n states, the set of belief states is an \(n\-1\)\-dimensional real space\. However, because the value of a sequence of actions only depends on the states, the expected value is a linear function of the values of the states\. Because plans can be conditional on observations, and we only consider optimal actions for any belief state, the optimal policy for any finite look\-ahead, is piecewise linear and convex\.
    
-   •
    
    Search over the space of controllers for the best [controller](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch2.S2.SS1.html "2.2.1 The Agent Function ‣ 2.2 Agent Systems ‣ Chapter 2 Agent Architectures and Hierarchical Control ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Thus, the agent searches over what to remember and what to do based on its belief state and observations\. Note that the first two proposals are instances of this approach: the agent remembers all of its history or the agent has a belief state that is a probability distribution over possible states\. In general, the agent may want to remember some parts of its history but have probabilities over some other features\. Because it is unconstrained over what to remember, the search space is enormous\.
    

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.