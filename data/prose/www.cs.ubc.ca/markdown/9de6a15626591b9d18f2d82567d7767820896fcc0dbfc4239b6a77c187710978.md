# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/%7Epoole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.SS1\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS1.html)[Previous](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html)[Up](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch9\.S5\.SS3\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS3.html)[Next](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/%7Epoole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 9\.5\.2 Value Iteration

Value iteration is a method of computing an optimal policy for an MDP and its value\.

Value iteration starts at the “end” and then works backward, refining an estimate of either Q\* or V\*\. There is really no end, so it uses an arbitrary end point\. Let Vk be the value function assuming there are k stages to go, and let Qk be the Q\-function assuming there are k stages to go\. These can be defined recursively\. Value iteration starts with an arbitrary function V0\. For subsequent stages, it uses the following equations to get the functions for k\+1 stages to go from the functions for k stages to go

|  |  |  |  |
| --- | --- | --- | --- |
|  | Qk\+1⁢\(s,a\) | \=R⁢\(s,a\)\+γ\*∑s′P⁢\(s′∣s,a\)\*Vk⁢\(s′\) |  |
|  | Vk⁢\(s\) | \=maxa⁡Qk⁢\(s,a\) |  |

It can either save the V⁢\[S\] array or the Q⁢\[S,A\] array\. Saving the V array results in less storage, but it is more difficult to determine an optimal action, and one more iteration is needed to determine which action results in the greatest value\.

1: procedure Value\_iteration\(S,A,P,R\)

2:      Inputs

3:          S is the set of all states

4:          A is the set of all actions

5:          P is state transition function specifying P⁢\(s′∣s,a\)

6:          R is a reward function R⁢\(s,a\)      

7:      Output

8:          π⁢\[S\] approximately optimal policy

9:          V⁢\[S\] value function      

10:      Local

11:          real array Vk⁢\[S\] is a sequence of value functions

12:          action array π⁢\[S\]      

13:      assign V0⁢\[S\] arbitrarily

14:      k:\=⁢0

15:      repeat

16:          k:\=⁢k\+1

17:          for each state s do

18:               Vk⁢\[s\]\=maxa⁡R⁢\(s,a\)\+γ\*∑s′P⁢\(s′∣s,a\)\*Vk\-1⁢\[s′\]          

19:      until termination

20:      for each state s do

21:          π⁢\[s\]\=arg⁡maxa⁡R⁢\(s,a\)\+γ\*∑s′P⁢\(s′∣s,a\)\*Vk⁢\[s′\]      

22:      return π,Vk

Figure 9\.16: Value iteration for MDPs, storing V

[Figure 9\.16](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS2.html#Ch9.F16 "Figure 9.16 ‣ 9.5.2 Value Iteration ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") shows the value iteration algorithm when the V array is stored\. This procedure converges no matter what the initial value function V0 is\. An initial value function that approximates V\* converges quicker than one that does not\. The basis for many abstraction techniques for MDPs is to use some heuristic method to approximate V\* and to use this as an initial seed for value iteration\.

###### Example 9\.31\.

Consider the two\-state MDP of [Example 9\.27](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html#Ch9.Thmciexamplered27 "Example 9.27. ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") with discount γ\=0\.8\. We write the value function as \[h⁢e⁢a⁢l⁢t⁢h⁢y⁢\_⁢v⁢a⁢l⁢u⁢e,s⁢i⁢c⁢k⁢\_⁢v⁢a⁢l⁢u⁢e\], and the Q\-function as \[\[h⁢e⁢a⁢l⁢t⁢h⁢y⁢\_⁢r⁢e⁢l⁢a⁢x,h⁢e⁢a⁢l⁢t⁢h⁢y⁢\_⁢p⁢a⁢r⁢t⁢y\],\[s⁢i⁢c⁢k⁢\_⁢r⁢e⁢l⁢a⁢x,s⁢i⁢c⁢k⁢\_⁢p⁢a⁢r⁢t⁢y\]\]\. Suppose initially the value function is \[0,0\]\. The next Q\-value is \[\[7,10\],\[0,2\]\], so the next value function is \[10,2\] \(obtained by Sam partying\)\. The next Q\-value is then

- **Row 1**

  - **Header cell 1:**
  
    S⁢t⁢a⁢t⁢e
  
  - **Header cell 2:**
  
    A⁢c⁢t⁢i⁢o⁢n
  
  - **Header cell 3 (colspan 3):**
  
    Value

- **Row 2**

  - **Cell 1:**
  
    h⁢e⁢a⁢l⁢t⁢h⁢y
  
  - **Cell 2:**
  
    r⁢e⁢l⁢a⁢x
  
  - **Cell 3:**
  
    7\+0\.8\*\(0\.95\*10\+0\.05\*2\)
  
  - **Cell 4:**
  
    \=
  
  - **Cell 5:**
  
    14\.68

- **Row 3**

  - **Cell 1:**
  
    h⁢e⁢a⁢l⁢t⁢h⁢y
  
  - **Cell 2:**
  
    p⁢a⁢r⁢t⁢y
  
  - **Cell 3:**
  
    10\+0\.8\*\(0\.7\*10\+0\.3\*2\)
  
  - **Cell 4:**
  
    \=
  
  - **Cell 5:**
  
    16\.08

- **Row 4**

  - **Cell 1:**
  
    s⁢i⁢c⁢k
  
  - **Cell 2:**
  
    r⁢e⁢l⁢a⁢x
  
  - **Cell 3:**
  
    0\+0\.8\*\(0\.5\*10\+0\.5\*2\)
  
  - **Cell 4:**
  
    \=
  
  - **Cell 5:**
  
    4\.8

- **Row 5**

  - **Cell 1:**
  
    s⁢i⁢c⁢k
  
  - **Cell 2:**
  
    p⁢a⁢r⁢t⁢y
  
  - **Cell 3:**
  
    2\+0\.8\*\(0\.1\*10\+0\.9\*2\)
  
  - **Cell 4:**
  
    \=
  
  - **Cell 5:**
  
    4\.24

So the next value function is \[16\.08,4\.8\]\. After 1000 iterations, the value function is \[35\.71,23\.81\]\. So the Q function is \[\[35\.10,35\.71\],\[23\.81,22\.0\]\]\. Therefore, the optimal policy is to party when healthy and relax when sick\.

###### Example 9\.32\.

Consider the nine squares around the \+10 reward of [Example 9\.28](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.html#Ch9.Thmciexamplered28 "Example 9.28. ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The discount is γ\=0\.9\. Suppose the algorithm starts with V0⁢\[s\]\=0 for all states s\.

The values of V1, V2, and V3 \(to one decimal point\) for these nine cells are

- **Row 1**

  - **Cell 1:**
  
    0
  
  - **Cell 2:**
  
    0
  
  - **Cell 3:**
  
    \-0\.1

- **Row 2**

  - **Cell 1:**
  
    0
  
  - **Cell 2:**
  
    10
  
  - **Cell 3:**
  
    \-0\.1

- **Row 3**

  - **Cell 1:**
  
    0
  
  - **Cell 2:**
  
    0
  
  - **Cell 3:**
  
    \-0\.1

- **Row 4**

  - **Cell 1 (colspan 3):**
  
    V1

- **Row 1**

  - **Cell 1:**
  
    0
  
  - **Cell 2:**
  
    6\.3
  
  - **Cell 3:**
  
    \-0\.1

- **Row 2**

  - **Cell 1:**
  
    6\.3
  
  - **Cell 2:**
  
    9\.8
  
  - **Cell 3:**
  
    6\.2

- **Row 3**

  - **Cell 1:**
  
    0
  
  - **Cell 2:**
  
    6\.3
  
  - **Cell 3:**
  
    \-0\.1

- **Row 4**

  - **Cell 1 (colspan 3):**
  
    V2

- **Row 1**

  - **Cell 1:**
  
    4\.5
  
  - **Cell 2:**
  
    6\.2
  
  - **Cell 3:**
  
    4\.4

- **Row 2**

  - **Cell 1:**
  
    6\.2
  
  - **Cell 2:**
  
    9\.7
  
  - **Cell 3:**
  
    6\.6

- **Row 3**

  - **Cell 1:**
  
    4\.5
  
  - **Cell 2:**
  
    6\.1
  
  - **Cell 3:**
  
    4\.4

- **Row 4**

  - **Cell 1 (colspan 3):**
  
    V3

After the first step of value iteration \(in V1\) the nodes get their immediate expected reward\. The center node in this figure is the \+10 reward state\. The right nodes have a value of \-0\.1, with the optimal actions being up, left, and down; each of these has a 0\.1 chance of crashing into the wall for an immediate expected reward of \-1\.

V2 are the values after the second step of value iteration\. Consider the node that is immediately to the left of the \+10 rewarding state\. Its optimal value is to go to the right; it has a 0\.7 chance of getting a reward of 10 in the following state, so that is worth 9 \(10 times the discount of 0\.9\) to it now\. The expected reward for the other possible resulting states is 0\. Thus, the value of this state is 0\.7\*9\=6\.3\.

Consider the node immediately to the right of the \+10 rewarding state after the second step of value iteration\. The agent’s optimal action in this state is to go left\. The value of this state is

|  |  |  |
| --- | --- | --- |
|  | 𝑃𝑟𝑜𝑏𝑅𝑒𝑤𝑎𝑟𝑑Future Value 0\.7\*\(0\+0\.9\*10\)Agent goes left\+0\.1\*\(0\+0\.9\*\-0\.1\)Agent goes up\+0\.1\*\(\-1\+0\.9\*\-0\.1\)Agent goes right\+0\.1\*\(0\+0\.9\*\-0\.1\)Agent goes down |  |

which evaluates to 6\.173, which is approximated to 6\.2 in V2 above\.

The \+10 reward state has a value less than 10 in V2 because the agent gets flung to one of the corners and these corners look bad at this stage\.

After the next step of value iteration, shown on the right\-hand side of the figure, the effect of the \+10 reward has progressed one more step\. In particular, the corners shown get values that indicate a reward in 3 steps\.

An applet is available on the book website showing the details of value iteration for this example\.

The value iteration algorithm of [Figure 9\.16](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS2.html#Ch9.F16 "Figure 9.16 ‣ 9.5.2 Value Iteration ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") has an array for each stage, but it really only needs to store the current and the previous arrays\. It can update one array based on values from the other\.

A common refinement of this algorithm is asynchronous value iteration\. Rather than sweeping through the states to create a new value function, asynchronous value iteration updates the states one at a time, in any order, and stores the values in a single array\. Asynchronous value iteration can store either the Q⁢\[s,a\] array or the V⁢\[s\] array\. [Figure 9\.17](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS2.html#Ch9.F17 "Figure 9.17 ‣ 9.5.2 Value Iteration ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") shows asynchronous value iteration when the Q array is stored\. It converges faster than value iteration and is the basis of some of the algorithms for [reinforcement learning](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch12.S1.html "12.1 Reinforcement Learning Problem ‣ Chapter 12 Learning to Act ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. Termination can be difficult to determine if the agent must guarantee a particular error, unless it is careful about how the actions and states are selected\. Often, this procedure is run indefinitely as an [anytime algorithm](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch1.S5.SS4.html "1.5.4 Computational Limits ‣ 1.5 Agent Design Space ‣ Chapter 1 Artificial Intelligence and Agents ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") where it is always prepared to give its best estimate of the optimal action in a state when asked\.

1: procedure Asynchronous\_value\_iteration\(S,A,P,R\)

2:      Inputs

3:          S is the set of all states

4:          A is the set of all actions

5:          P is state transition function specifying P⁢\(s′∣s,a\)

6:          R is a reward function R⁢\(s,a\)      

7:      Output

8:          π⁢\[s\] approximately optimal policy

9:          Q⁢\[S,A\] value function      

10:      Local

11:          real array Q⁢\[S,A\]

12:          action array π⁢\[S\]      

13:      assign Q⁢\[S,A\] arbitrarily

14:      repeat

15:          select a state s

16:          select an action a

17:          Q⁢\[s,a\]\=R⁢\(s,a\)\+γ\*∑s′P⁢\(s′∣s,a\)\*maxa′⁡Q⁢\[s′,a′\]

18:      until termination

19:      for each state s do

20:          π⁢\[s\]\=arg⁡maxa⁡Q⁢\[s,a\]      

21:      return π,Q

Figure 9\.17: Asynchronous value iteration for MDPs

Asynchronous value iteration could also be implemented by storing just the V⁢\[s\] array\. In that case, the algorithm selects a state s and carries out the update:

|  |  |  |
| --- | --- | --- |
|  | V⁢\[s\]:\=maxa⁢R⁢\(s,a\)\+γ\*⁢∑s′P⁢\(s′∣s,a\)\*V⁢\[s′\]\. |  |

Although this variant stores less information, it is more difficult to extract the policy\. It requires one extra backup to determine which action a results in the maximum value\. This can be done using

|  |  |  |
| --- | --- | --- |
|  | π⁢\[s\]:\=arg⁡maxa⁢⁢R⁢\(s,a\)\+γ\*∑s′P⁢\(s′∣s,a\)\*V⁢\[s′\]\. |  |

###### Example 9\.33\.

In [Example 9\.32](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch9.S5.SS2.html#Ch9.Thmciexamplered32 "Example 9.32. ‣ 9.5.2 Value Iteration ‣ 9.5 Decision Processes ‣ Chapter 9 Planning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), the state one step up and one step to the left of the \+10 reward state only had its value updated after three value iterations, in which each iteration involved a sweep through all of the states\.

In asynchronous value iteration, the \+10 reward state can be chosen first\. Next, the node to its left can be chosen, and its value will be 0\.7\*0\.9\*10\=6\.3\. Next, the node above that node could be chosen, and its value would become 0\.7\*0\.9\*6\.3\=3\.969\. Note that it has a value that reflects that it is close to a \+10 reward after considering 3 states, not 300 states, as does value iteration\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.