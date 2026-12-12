# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch8\.S5\.SS6\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S5.SS6.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch8\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch8\.S6\.SS1\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS1.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 8\.6 Stochastic Simulation

Many problems are too big for exact inference, so one must resort to [approximate inference](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S4.html#I1.ix84 "item Approximate inference ‣ 8.4 Probabilistic Inference ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. One of the most effective methods is based on generating random samples from the \(posterior\) distribution that the network specifies\.

Stochastic simulation is based on the idea that a set of samples can be mapped to and from probabilities\. For example, the probability P⁢\(a\)\=0\.14 means that out of 1000 samples, about 140 will have a true\. Inference can be carried out by going from probabilities into samples and from samples into probabilities\.

The following sections consider three problems:

-   •
    
    how to generate samples,
    
-   •
    
    how to infer probabilities from samples, and
    
-   •
    
    how to incorporate observations\.
    

These form the basis for methods that use sampling to compute the posterior distribution of a variable in a belief network, including rejection sampling, importance sampling, particle filtering and Markov chain Monte Carlo\.

-   [8\.6\.1 Sampling from a Single Variable](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS1.html "8.6.1 Sampling from a Single Variable ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.2 Forward Sampling in Belief Networks](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS2.html "8.6.2 Forward Sampling in Belief Networks ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.3 Rejection Sampling](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS3.html "8.6.3 Rejection Sampling ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.4 Likelihood Weighting](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS4.html "8.6.4 Likelihood Weighting ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.5 Importance Sampling](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS5.html "8.6.5 Importance Sampling ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.6 Particle Filtering](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS6.html "8.6.6 Particle Filtering ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [8\.6\.7 Markov Chain Monte Carlo](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch8.S6.SS7.html "8.6.7 Markov Chain Monte Carlo ‣ 8.6 Stochastic Simulation ‣ Chapter 8 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.