# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/%7Epoole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch14\.S3\.SS3\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S3.SS3.html)[Previous](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch14\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.html)[Up](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/2e/html2e/ArtInt2e\.Ch14\.S4\.SS1\.html](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS1.html)[Next](https://www.cs.ubc.ca/%7Epoole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/%7Epoole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 14\.4 Implementing Knowledge\-Based Systems

It is often useful for an agent to be able to represent and reason about its own reasoning in what is called reflection\. Explicitly reasoning about its own representations and reasoning enables an agent to modify these for its own particular circumstances\.

This section considers one use of reflection, namely, implementing light\-weight tools for building new languages with features that are required for particular applications\. By making it easy to implement new languages and tools, the best language for each application can be used\. The language and tools can evolve as the application evolves\.

A meta\-interpreter for a language is an interpreter for the language written in the same language\. Such an interpreter is useful because modifications allow for quick prototyping of new languages with useful features\. Once the language has proven its utility, a compiler for the language may be developed to improve efficiency\.

When implementing one language inside another, the language being implemented is called the base language, or sometimes the object language, and the language in which it is implemented is called the metalanguage\. Expressions in the base language are said to be at the base level, and expressions in the metalanguage are at the meta\-level\. We first define a meta\-interpreter for the definite clause language presented in [Chapter 13](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch13.html "Chapter 13 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. We then show how the base language can be modified or extended, and tools such as explanation and debugging facilities can be provided by modifying the meta\-interpreter\.

-   [14\.4\.1 Base Languages and Metalanguages](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS1.html "14.4.1 Base Languages and Metalanguages ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [14\.4\.2 A Vanilla Meta\-Interpreter](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS2.html "14.4.2 A Vanilla Meta-Interpreter ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [14\.4\.3 Expanding the Base Language](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS3.html "14.4.3 Expanding the Base Language ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [14\.4\.4 Depth\-Bounded Search](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS4.html "14.4.4 Depth-Bounded Search ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [14\.4\.5 Meta\-Interpreter to Build Proof Trees](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS5.html "14.4.5 Meta-Interpreter to Build Proof Trees ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

-   [14\.4\.6 Delaying Goals](https://www.cs.ubc.ca/%7Epoole/aibook/2e/html2e/ArtInt2e.Ch14.S4.SS6.html "14.4.6 Delaying Goals ‣ 14.4 Implementing Knowledge-Based Systems ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.