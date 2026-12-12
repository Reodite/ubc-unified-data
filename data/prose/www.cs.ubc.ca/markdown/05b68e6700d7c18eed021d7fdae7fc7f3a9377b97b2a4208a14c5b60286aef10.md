# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch5\.S1\.SS1\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S1.SS1.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch5\.S1\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S1.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch5\.S2\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S2.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 5\.1\.2 Semantics of the Propositional Calculus

Semantics defines the meaning of the sentences of a language\. When the sentences are about a \(real or imagined\) world, semantics specifies how to put symbols of the language into correspondence with the world\.

The semantics of propositional calculus is defined below\. Intuitively, atoms have meaning to someone and are either true or false in interpretations\. The truth of atoms gives the truth of other propositions in interpretations\.

An interpretation consists of a function π that maps atoms to \{true, false\}\. If π⁢\(a\)\=true, atom a is true in the interpretation, or the interpretation assigns true to a\. If π⁢\(a\)\=false, atom a is false in the interpretation\. Sometimes it is useful to think of π as the set of the atoms that map to true, and the rest of the atoms map to false\.

Whether a compound proposition is true in an interpretation is inferred using the truth table of [Figure 5\.1](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S1.SS2.html#Ch5.F1 "Figure 5.1 ‣ 5.1.2 Semantics of the Propositional Calculus ‣ 5.1 Propositions ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") from the truth values of the components of the proposition\.

Note that truth values are only defined with respect to interpretations; propositions may have different truth values in different interpretations\.

| p | q | ¬⁢p | p∧⁢q | p∨⁢q | p←⁢q | p→q | p↔q |
| --- | --- | --- | --- | --- | --- | --- | --- |
| true | true | false | true | true | true | true | true |
| true | false | false | false | true | true | false | false |
| false | true | true | false | true | false | true | false |
| false | false | true | false | false | true | true | true |

Figure 5\.1: Truth table defining ¬, ∧, ∨, ←, →, and ↔

###### Example 5\.1\.

Suppose there are three atoms: ai\_is\_fun, happy, and light\_on\.

Suppose interpretation I1 assigns true to ai\_is\_fun, false to happy, and true to light\_on\. That is, I1 is defined by the function π1

|  |  |  |
| --- | --- | --- |
|  | π1⁢\(ai\_is\_fun\)\=𝑡𝑟𝑢𝑒, ⁢π1⁢\(ℎ𝑎𝑝𝑝𝑦\)\=𝑓𝑎𝑙𝑠𝑒, ⁢π1⁢\(light\_on\)\=𝑡𝑟𝑢𝑒\. |  |

Then

-   •
    
    ai\_is\_fun is true in I1
    
-   •
    
    ¬⁢ai\_is\_fun is false in I1
    
-   •
    
    happy is false in I1
    
-   •
    
    ¬⁢ℎ𝑎𝑝𝑝𝑦 is true in I1
    
-   •
    
    ai\_is\_fun∨ℎ𝑎𝑝𝑝𝑦 is true in I1
    
-   •
    
    ai\_is\_fun←ℎ𝑎𝑝𝑝𝑦 is true in I1
    
-   •
    
    ℎ𝑎𝑝𝑝𝑦←ai\_is\_fun is false in I1
    
-   •
    
    ai\_is\_fun←ℎ𝑎𝑝𝑝𝑦∧light\_on is true in I1\.
    

Suppose interpretation I2 assigns false to ai\_is\_fun, true to happy, and false to light\_on:

-   •
    
    ai\_is\_fun is false in I2
    
-   •
    
    ¬⁢ai\_is\_fun is true in I2
    
-   •
    
    happy is true in I2
    
-   •
    
    ¬⁢ℎ𝑎𝑝𝑝𝑦 is false in I2
    
-   •
    
    ai\_is\_fun∨ℎ𝑎𝑝𝑝𝑦 is true in I2
    
-   •
    
    ai\_is\_fun←ℎ𝑎𝑝𝑝𝑦 is false in I2
    
-   •
    
    ai\_is\_fun←light\_on is true in I2
    
-   •
    
    ai\_is\_fun←ℎ𝑎𝑝𝑝𝑦∧light\_on is true in I2\.
    

A knowledge base is a set of propositions that are stated to be true\. An element of the knowledge base is an axiom\.

A model of a knowledge base KB is an interpretation in which all the propositions in KB are true\.

If KB is a knowledge base and g is a proposition, g is a logical consequence of KB, written as

|  |  |  |
| --- | --- | --- |
|  | KB⊧g |  |

if g is true in every model of KB\. Thus KB⊧̸g, meaning g is not a logical consequence of KB, when there is a model of KB in which g is false\.

That is, KB⊧g means no interpretation exists in which KB is true and g is false\. The definition of logical consequence places no constraints on the truth value of g in an interpretation where KB is false\.

If KB⊧g we also say g logically follows from KB, or KB entails g\.

###### Example 5\.2\.

Suppose KB is the following knowledge base:

|  |  |  |
| --- | --- | --- |
|  | sam\_is\_happy\. |  |
|  | ai\_is\_fun\. |  |
|  | worms\_live\_underground\. |  |
|  | night\_time\. |  |
|  | bird\_eats\_apple\. |  |
|  | apple\_is\_eaten←bird\_eats\_apple\. |  |
|  | switch\_1\_is\_up←sam\_is\_in\_room∧night\_time\. |  |

Given this knowledge base,

|  |  |  |
| --- | --- | --- |
|  | 𝐾𝐵⊧bird\_eats\_apple\. |  |
|  | 𝐾𝐵⊧apple\_is\_eaten\. |  |

KB does not entail switch\_1\_is\_up as there is a model of the knowledge base where switch\_1\_is\_up is false\. Note that sam\_is\_in\_room must be false in that interpretation\.

## The Human’s View of Semantics

The description of semantics does not tell us why semantics is interesting or how it can be used as a basis to build intelligent systems\. The basic idea behind the use of logic is that, when a knowledge base designer has a particular world to characterize, the designer can choose that world as an intended interpretation, choose meanings for the symbols with respect to that world, and write propositions about what is true in that world\. When the system computes a logical consequence of a knowledge base, the designer can interpret this answer with respect to the intended interpretation\. A designer should communicate this meaning to other designers and users so that they can also interpret the answer with respect to the meaning of the symbols\.

The logical entailment “KB⊧g” is a semantic relation between a set of propositions \(KB\) and a proposition it entails, g\. Both KB and g are symbolic, and so they can be represented in the computer\. The meaning may be with reference to the world, which is typically not symbolic\. The ⊧ relation is not about computation or proofs; it provides the specification of what follows from some statements about what is true\.

The methodology used by a knowledge base designer to represent a world can be expressed as follows:

**Step 1**

A knowledge base designer chooses a task domain or world to represent, which is the intended interpretation\. This could be some aspect of the real world \(for example, the structure of courses and students at a university, or a laboratory environment at a particular point in time\), some imaginary world \(such as the world of Alice in Wonderland, or the state of the electrical environment if a switch breaks\), or an abstract world \(for example, the world of numbers and sets\)\.

**Step 2**

The knowledge base designer selects atoms to represent propositions of interest\. Each atom has a precise meaning with respect to the intended interpretation\.

**Step 3**

The knowledge base designer tells the system propositions that are true in the intended interpretation\. This is often called axiomatizing the domain, where the given propositions are the axioms of the domain\.

**Step 4**

The knowledge base designer can now ask questions about the intended interpretation\. The system can answer these questions\. The designer is able to interpret the answers using the meaning assigned to the symbols\.

Within this methodology, the designer does not actually tell the computer anything until step 3\. The first two steps are carried out in the head of the designer\.

Designers should document the meanings of the symbols so that they can make their representations understandable to other people, so that they remember what each symbol means, and so that they can check the truth of the given propositions\. A specification of meaning of the symbols is called an ontology\. Ontologies can be informally specified in comments, but they are increasingly specified in formal languages to enable semantic interoperability – the ability to use symbols from different knowledge bases together\. Ontologies are discussed in detail in [Chapter 14](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.html "Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

Step 4 can be carried out by people as long as they understand the meaning of the symbols\. Other people who know the meaning of the symbols in the question and the answer, and who trust the knowledge base designer to have told the truth, can interpret answers to their questions as being correct in the world under consideration\.

## The Computer’s View of Semantics

The knowledge base designer who provides information to the system has an intended interpretation and interprets symbols according to that intended interpretation\. The designer states knowledge, in terms of propositions, about what is true in the intended interpretation\. The computer does not have access to the intended interpretation – only to the propositions in the knowledge base\. Let KB be a given knowledge base\. As will be shown, the computer is able to tell if some statement is a logical consequence of KB\. The intended interpretation is a model of the axioms if the knowledge base designer has been truthful according to the meaning assigned to the symbols\. Assuming the intended interpretation is a model of KB, if a proposition is a logical consequence of KB, it is true in the intended interpretation because it is true in all models of KB\.

The concept of logical consequence seems like exactly the right tool to infer implicit information from an axiomatization of a world\. Suppose KB represents the knowledge about the intended interpretation; that is, the intended interpretation is a model of KB, and that is all the system knows about the intended interpretation\. If KB⊧g, then g must be true in the intended interpretation, because it is true in all models of the knowledge base\. If KB⊧̸g, meaning g is not a logical consequence of KB, there is a model of KB in which g is false\. As far as the computer is concerned, the intended interpretation may be the model of KB in which g is false, and so it does not know whether g is true in the intended interpretation\.

Given a knowledge base, the models of the knowledge base correspond to all of the ways that the world could be, given that the knowledge base is true\.

###### Example 5\.3\.

Consider the knowledge base of [Example 5\.2](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S1.SS2.html#Ch5.Thmciexamplered2 "Example 5.2. ‣ 5.1.2 Semantics of the Propositional Calculus ‣ 5.1 Propositions ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. The user could interpret these symbols as having some meaning\. The computer does not know the meaning of the symbols, but it can still draw conclusions based on what it has been told\. It can conclude that apple\_is\_eaten is true in the intended interpretation\. It cannot conclude switch\_1\_is\_up because it does not know if sam\_is\_in\_room is true or false in the intended interpretation\.

If the knowledge base designer tells lies – some axioms are false in the intended interpretation – the computer’s answers are not guaranteed to be true in the intended interpretation\.

It is very important to understand that, until we consider computers with perception and the ability to act in the world, the computer does not know the meaning of the symbols\. It is the human that gives the symbols meaning\. All the computer knows about the world is what it is told about the world\. However, because the computer can provide logical consequences of the knowledge base, it can draw conclusions that are true in the world\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.