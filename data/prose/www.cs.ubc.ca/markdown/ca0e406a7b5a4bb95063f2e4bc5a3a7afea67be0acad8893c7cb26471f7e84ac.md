# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.SS2\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS2.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 9\.5\.1 Policies

In a fully\-observable Markov decision process, the agent gets to observe its current state before deciding which action to carry out\. For now assume that the Markov decision process is fully observable\. A policy specifies what the agent should do as a function of the state it is in\. A stationary policy is a function π:S→A\. In a non\-stationary policy the action is a function of the state and the time; we assume policies are stationary\.

Given a reward criterion, a policy has an expected value for every state\. Let Vπ⁢\(s\) be the expected value of following π in state s\. This specifies how much value the agent expects to receive from following the policy in that state\. Policy π is an optimal policy if there is no policy π′ and no state s such that Vπ′⁢\(s\)&gt;Vπ⁢\(s\)\. That is, it is a policy that has a greater or equal expected value at every state than any other policy\.

###### Example 9\.29\.

For [Example 9\.27](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html#Ch9.Thmciexamplered27 "Example 9.27. ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), with two states and two actions, there are 22\=4 policies:

-   •
    
    Always relax\.
    
-   •
    
    Always party\.
    
-   •
    
    Relax if healthy and party if sick\.
    
-   •
    
    Party if healthy and relax if sick\.
    

The total reward for all of these is infinite because the agent never stops, and can never continually get a reward of 0\. To determine the average reward is left as an exercise \([Exercise 14](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S8.html#I1.i14 "item 14 ‣ 9.8 Exercises ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\)\. How to compute the discounted reward is discussed in the next section\.

###### Example 9\.30\.

In the MDP of [Example 9\.28](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html#Ch9.Thmciexamplered28 "Example 9.28. ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") there are 100 states and 4 actions, therefore there are 4100≈1060 stationary policies\. Each policy specifies an action for each state\.

For infinite horizon problems, a stationary MDP always has an optimal stationary policy\. However for finite\-stage problems, a non\-stationary policy might be better than all stationary policies\. For example, if the agent had to stop at time n, for the last decision in some state, the agent would act to get the largest immediate reward without considering the future actions, but for earlier decisions it may decide to get a lower reward immediately to obtain a larger reward later\.

## Value of a Policy

Consider how to compute the expected value, using the discounted reward of a policy, given a discount factor of γ\. The value is defined in terms of two interrelated functions:

-   •
    
    Vπ⁢\(s\) is the expected value of following policy π in state s\.
    
-   •
    
    Qπ⁢\(s,a\), is the expected value, starting in state s of doing action a, then following policy π\. This is called the Q\-value of policy π\.
    

Qπ and Vπ are defined recursively in terms of each other\. If the agent is in state s, performs action a, and arrives in state s′, it gets the immediate reward of R⁢\(s,a,s′\) plus the discounted future reward, γ⁢Vπ⁢\(s′\)\. When the agent is planning it does not know the actual resulting state, so it uses the expected value, averaged over the possible resulting states:

- **Row 1**

  - **Cell 1:**
  
    (empty)
  
  - **Cell 2:**
  
    Qπ⁢\(s,a\)
  
  - **Cell 3:**
  
    \=∑s′P⁢\(s′∣s,a\)⁢\(R⁢\(s,a,s′\)\+γ⁢Vπ⁢\(s′\)\)
  
  - **Cell 4:**
  
    (empty)

- **Row 2**

  - **Cell 1:**
  
    (empty)
  
  - **Cell 2:**
  
    (empty)
  
  - **Cell 3:**
  
    \=R⁢\(s,a\)\+γ⁢∑s′P⁢\(s′∣s,a\)⁢Vπ⁢\(s′\)
  
  - **Cell 4:**
  
    (empty)
  
  - **Cell 5 (rowspan 1):**
  
    \(9\.2\)

where R⁢\(s,a\)\=∑s′P⁢\(s′∣s,a\)⁢R⁢\(s,a,s′\)\.

Vπ⁢\(s\) is obtained by doing the action specified by π and then following π:

|  |  |  |  |
| --- | --- | --- | --- |
|  | Vπ⁢\(s\) | \=Qπ⁢\(s,π⁢\(s\)\)\. |  |

## Value of an Optimal Policy

Let Q\*⁢\(s,a\), where s is a state and a is an action, be the expected value of doing a in state s and then following the optimal policy\. Let V\*⁢\(s\), where s is a state, be the expected value of following an optimal policy from state s\.

Q\* can be defined analogously to Qπ:

|  |  |  |  |
| --- | --- | --- | --- |
|  | Q\*⁢\(s,a\) | \=∑s′P⁢\(s′∣s,a\)⁢\(R⁢\(s,a,s′\)\+γ⁢V\*⁢\(s′\)\) |  |
|  |  | \=R⁢\(s,a\)\+γ⁢∑s′P⁢\(s′∣s,a\)⁢γ⁢V\*⁢\(s′\)\. |  |

V\*⁢\(s\) is obtained by performing the action that gives the best value in each state:

|  |  |  |  |
| --- | --- | --- | --- |
|  | V\*⁢\(s\) | \=maxa⁡Q\*⁢\(s,a\)\. |  |

An optimal policy π\* is one of the policies that gives the best value for each state:

|  |  |  |  |
| --- | --- | --- | --- |
|  | π\*⁢\(s\) | \=arg⁡maxa⁡Q\*⁢\(s,a\) |  |

where arg⁡maxa⁡Q\*⁢\(s,a\) is a function of state s, and its value is an action a that results in the maximum value of Q\*⁢\(s,a\)\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.