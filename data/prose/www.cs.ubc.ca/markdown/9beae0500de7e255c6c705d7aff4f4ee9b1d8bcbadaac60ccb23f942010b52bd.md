## [David Poole](http://www.cs.ubc.ca/spider/poole/)

### March 30, 2010

### 

Abstract

This manual describes AILog, \(formerly CILog\), a simple representation and reasoning system based on the books [Artificial Intelligence: foundations of computational agents](http://www.cs.ubc.ca/spider/poole/aibook/) [\[Poole and Mackworth \(2010\)\]](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_19.html#Poole:2009aa) and [Computational Intelligence: A Logical Approach](http://www.cs.ubc.ca/spider/poole/ci.html) [\[Poole, Mackworth, and Goebel \(1998\)\]](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_19.html#reason:PooMacGoe97a), and the Independent Choice Logic [\[Poole \(2008\)\]](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_19.html#Poole:2008aa) for the probabilistic reasoning\. AILog provides:

-   a definite clause representation and reasoning system
-   a simple tell\-ask user interface, where the user can tell the system facts and ask questions of the system
-   explanation facilities to explain how a goal was proved, why an answer couldn't be found, why a question was asked, why an error\-producing goal was called, and why the depth\-bound was reached
-   knowledge\-level debugging tools, that let the user debug incorrect answers, missing answers, why the system asks a question, system errors, and possible infinite loops
-   depth\-bounded search, that can be used to investigate potential infinite loops and used to build an iterative\-deepening search procedure
-   sound negation\-as\-failure, that interacts appropriately with the depth\-bound
-   ask\-the\-user facilities
-   assumables for finding conflicts \(e\.g\., in consistency based diagnosis\) and for abduction
-   probabilistic reasoning, integrated with negation as failure\.

Although it has similarities with Prolog, it should not be seen as "programming in logic", but as "representing in logic"\. The tools are designed for the case where you are trying to model a domain in logic and can ask the system questions about what follows\. It can explain its reasoning in terms of the domain\.

AILog is a purely declarative representation and reasoning system\. It is intended as a pedagogical tool to present a simple logic that can be used for AI problems\. It is meant for programming in the small, where you can axiomatize a domain, ask questions and debug the knowledge base, without knowing how answers are produced\. There may be sophisticated problem\-solving techniques used in finding answers\[[1](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_21.html#footnote-1)\]\.

We have many examples of [probabilistic reasoning in AILog2](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog2.html), as well as of the [examples from the new book](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_code/ailog_code.html) available\. The examples from [cilog](http://www.cs.ubc.ca/spider/poole/ci/code/cilog/cilog_code/cilog_code.html) should also work\.

This manual is also available in [PDF format](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man.pdf)\. This is suitable for printing, but also contains hyperlinks\.

-   [1 Getting and Starting AILog](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_1.html)
-   [2 Help and Exiting](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_2.html)
-   [3 Syntax](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_3.html)
    -   [3\.1 Individuals and Relations](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_4.html)
-   [4 Ask and Tell](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_5.html)
-   [5 Loading and Listing Knowledge Bases](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_6.html)
-   [6 Explanation and Debugging](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_7.html)
    -   [6\.1 How? Questions](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_8.html)
    -   [6\.2 Whynot? Questions](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_9.html)
    -   [6\.3 Depth Bound](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_10.html)
    -   [6\.4 Why? Questions](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_11.html)
-   [7 Ask\-the\-user](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_12.html)
-   [8 Built\-in predicates](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_13.html)
-   [9 Assumables](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_14.html)
-   [10 Negation\-as\-failure](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_15.html)
-   [11 Probabilities](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_16.html)
    -   [11\.1 Experimental Probabilistic Features](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_17.html)
-   [12 Copyright](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_18.html)
-   [References](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_19.html)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_20.html)
-   [Footnotes](https://www.cs.ubc.ca/%7Epoole/aibook/code/ailog/ailog_man_21.html)