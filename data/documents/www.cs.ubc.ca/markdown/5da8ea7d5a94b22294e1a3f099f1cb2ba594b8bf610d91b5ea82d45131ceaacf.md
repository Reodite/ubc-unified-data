# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch13\.S6\.SS7\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.S6.SS7.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch13\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch13\.S7\.SS1\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.S7.SS1.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 13\.7 Equality

Sometimes it is useful to use more than one term to name a single individual\. For example, the terms 4\*4, 24, 273\-257, and 16 may denote the same number\. Sometimes, you want to have each name refer to a different individual\. For example, you may want unique names for different courses in a university\. Sometimes you do not know whether or not two names denote the same individual – for example, whether the 8 a\.m\. delivery person is the same as the 1 p\.m\. delivery person\.

This section considers the role of equality, which allows us to represent whether or not two terms denote the same individual in the world\. Note that, in the definite clause language presented earlier in the chapter, all of the answers were valid whether or not terms denoted the same individuals\.

Equality is a special predicate symbol with a standard domain\-independent intended interpretation\.

Term t1 equals term t2, written t1\=t2, is true in interpretation I if t1 and t2 denote the same individual in I\.

Equality does not mean similarity\. If a and b are constants and a\=b, it is not the case that there are two things that are similar or even identical\. Rather, it means there is one thing with two names\.

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x469.png)

Figure 13\.14: Two chairs

###### Example 13\.43\.

Consider the world of two chairs given in [Figure 13\.14](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.S7.html#Ch13.F14 "Figure 13.14 ‣ 13.7 Equality ‣ Chapter 13 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. In this world it is not true that c⁢h⁢a⁢i⁢r⁢1\=c⁢h⁢a⁢i⁢r⁢2, even though the two chairs may be identical in all respects; without representing the exact position of the chairs, they cannot be distinguished\. It may be the case that c⁢h⁢a⁢i⁢r⁢O⁢n⁢R⁢i⁢g⁢h⁢t\=c⁢h⁢a⁢i⁢r⁢2\. It is not the case that the chair on the right is similar to chair2\. It is chair2\.

-   [13\.7\.1 Allowing Equality Assertions](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.S7.SS1.html "13.7.1 Allowing Equality Assertions ‣ 13.7 Equality ‣ Chapter 13 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [13\.7\.2 Unique Names Assumption](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch13.S7.SS2.html "13.7.2 Unique Names Assumption ‣ 13.7 Equality ‣ Chapter 13 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.