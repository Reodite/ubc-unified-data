Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 6\.5\.3 Algorithms for Monitoring and Smoothing

You can use any standard belief\-network algorithms, such as VE or particle filtering, to carry out monitoring or smoothing\. However, you can take advantage of the fact that time moves forward and that you are getting observations in time and are interested in the state at the current time\.

In **belief monitoring** or **filtering**, an agent computes the probability of the current state given the history of observations\. In terms of the HMM of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_161.html#hmm-fig) [6\.14](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_161.html#hmm-fig), for each *i*, the agent wants to compute *P\(S\[subscript: i\]\|o\[subscript: 0\],\.\.\.,o\[subscript: i\]\)*, which is the distribution over the state at time *i* given the particular observation of *o\[subscript: 0\],\.\.\.,o\[subscript: i\]*\. This can easily be done using VE:

> *
> 
> |  |  |  |
> | --- | --- | --- |
> | P\(S\[subscript: i\]\|o\[subscript: 0\],\.\.\.,o\[subscript: i\]\) | ∝ | P\(S\[subscript: i\],o\[subscript: 0\],\.\.\.,o\[subscript: i\]\) |
> |  | \= | P\(o\[subscript: i\]\|S\[subscript: i\]\) P\(S\[subscript: i\],o\[subscript: 0\],\.\.\.,o\[subscript: i\-1\]\) |
> |  | \= | P\(o\[subscript: i\]\|S\[subscript: i\]\) ∑\[subscript: S\[subscript: i\-1\]\]P\(S\[subscript: i\],S\[subscript: i\-1\],o\[subscript: 0\],\.\.\.,o\[subscript: i\-1\]\) |
> |  | \= | P\(o\[subscript: i\]\|S\[subscript: i\]\) ∑\[subscript: S\[subscript: i\-1\]\]P\(S\[subscript: i\]\|S\[subscript: i\-1\]\) P\(S\[subscript: i\-1\],o\[subscript: 0\],\.\.\.,o\[subscript: i\-1\]\) |
> |  | ∝ | P\(o\[subscript: i\]\|S\[subscript: i\]\) ∑\[subscript: S\[subscript: i\-1\]\]P\(S\[subscript: i\]\|S\[subscript: i\-1\]\) P\(S\[subscript: i\-1\]\|o\[subscript: 0\],\.\.\.,o\[subscript: i\-1\]\)\. |
> 
> *

Suppose the agent has computed the previous belief based on the observations received up until time *i\-1*\. That is, it has a factor representing *P\(S\[subscript: i\-1\]\|o\[subscript: 0\],\.\.\.,o\[subscript: i\-1\]\)*\. Note that this is just a factor on *S\[subscript: i\-1\]*\. To compute the next belief, it multiplies this by *P\(S\[subscript: i\]\|S\[subscript: i\-1\]\)*, sums out *S\[subscript: i\-1\]*, multiplies this by the factor *P\(o\[subscript: i\]\|S\[subscript: i\]\)* , and normalizes\.

Multiplying a factor on *S\[subscript: i\-1\]* by the factor *P\(S\[subscript: i\]\|S\[subscript: i\-1\]\)* and summing out *S\[subscript: i\-1\]* is **matrix multiplication**\. Multiplying the result by *P\(o\[subscript: i\]\|S\[subscript: i\]\)* is called the **dot product**\. Matrix multiplication and dot product are simple instances of VE\.

**Example 6\.30:** Consider the domain of [Example](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_162.html#localization-ex) [6\.28](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_162.html#localization-ex)\. An observation of a door involves multiplying the probability of each location *L* by *P\(door\|Loc\=L\)* and renormalizing\. A move right involves, for each state, doing a forward simulation of the move\-right action in that state weighted by the probability of being in that state\.

For many problems the state space is too big for exact inference\. For these domains, [particle filtering](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_158.html) is often very effective\. With temporal models, resampling typically occurs at every time step\. Once the evidence has been observed, and the posterior probabilities of the samples have been computed, they can be resampled\.

**Smoothing** is the problem of computing the probability distribution of a state variable in an HMM given past and future observations\. The use of future observations can make for more accurate predictions\. Given a new observation it is possible to update all previous state estimates with one sweep through the states using VE; see [Exercise](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_168.html#hmm-filtering-exercise) [6\.11](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_168.html#hmm-filtering-exercise)\.