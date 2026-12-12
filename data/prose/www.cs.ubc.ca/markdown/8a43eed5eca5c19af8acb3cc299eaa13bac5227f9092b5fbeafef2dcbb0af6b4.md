David L\. Poole &amp; Alan K\. Mackworth

# [Artificial  
Intelligence 3E](https://artint.info/)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch15\.S3\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.S3.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch15\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.html)[Up](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch15\.S5\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.S5.html)[Next](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-right.gif)

-   [Home](https://artint.info/)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.html)

# 15\.4 Datalog: A Relational Rule Language

Datalog expands the language of [propositional definite clauses](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S3.html "5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") to include individuals and relations\. It can be seen as a restricted form of the predicate logic where

-   •
    
    The only formulas allowed are definite clauses, of the form h←⁢a1∧⁢…∧⁢am, where h is the head and a1∧⁢…∧⁢am is the body\. If m&gt;0, the clause is called a rule\. If m\=0, the “←” is ignored and the clause is called a fact\.
    
-   •
    
    There is no explicit quantification; all variables are assumed to be universally quantified at the outside of the clause\.
    
    The clause h⁢\(X\)←⁢b⁢\(X,Y\) thus means ∀X⁢∀Y⁢\(h⁢\(X\)←⁢b⁢\(X,Y\)\), which is equivalent to ∀X⁢\(h⁢\(X\)←⁢∃Y⁢b⁢\(X,Y\)\)\.
    

Datalog is of interest because it is a database language for defining and querying relations\.

###### Example 15\.10\.

A relation is often written as a table:

| Course | Section | Time | Room |
| --- | --- | --- | --- |
| cs111 | 7 | 830 | dp101 |
| cs422 | 2 | 1030 | cc208 |
| cs502 | 1 | 1230 | dp202 |

This can be represented using a relation s⁢c⁢h⁢e⁢d⁢u⁢l⁢e⁢d⁢\(C⁢o⁢u⁢r⁢s⁢e,S⁢e⁢c⁢t⁢i⁢o⁢n,T⁢i⁢m⁢e,R⁢o⁢o⁢m\), with the knowledge base containing the facts

|  |  |  |
| --- | --- | --- |
|  | s⁢c⁢h⁢e⁢d⁢u⁢l⁢e⁢d⁢\(c⁢s⁢111,7,830,d⁢p⁢101\)\.s⁢c⁢h⁢e⁢d⁢u⁢l⁢e⁢d⁢\(c⁢s⁢422,2,1030,c⁢c⁢208\)\.s⁢c⁢h⁢e⁢d⁢u⁢l⁢e⁢d⁢\(c⁢s⁢502,1,1230,d⁢p⁢202\)\. |  |

Suppose the relation e⁢n⁢r⁢o⁢l⁢l⁢e⁢d⁢\(S⁢t⁢u⁢d⁢e⁢n⁢t⁢N⁢u⁢m,C⁢o⁢u⁢r⁢s⁢e,S⁢e⁢c⁢t⁢i⁢o⁢n\) is also defined by facts\. The relation b⁢u⁢s⁢y⁢\(S⁢t⁢u⁢d⁢e⁢n⁢t⁢N⁢u⁢m,T⁢i⁢m⁢e\), which is the join of these relations, projected into student number and time, can be represented using the rule

|  |
| --- |
| b⁢u⁢s⁢y⁢\(S⁢t⁢u⁢d⁢e⁢n⁢t,T⁢i⁢m⁢e\)← |
|        e⁢n⁢r⁢o⁢l⁢l⁢e⁢d⁢\(S⁢t⁢u⁢d⁢e⁢n⁢t,C⁢o⁢u⁢r⁢s⁢e,S⁢e⁢c⁢t⁢i⁢o⁢n\)∧ |
|        s⁢c⁢h⁢e⁢d⁢u⁢l⁢e⁢d⁢\(C⁢o⁢u⁢r⁢s⁢e,S⁢e⁢c⁢t⁢i⁢o⁢n,T⁢i⁢m⁢e,R⁢o⁢o⁢m\)\. |

A student is busy at a time if they are enrolled in a section of a course that is scheduled at that time\.

###### Example 15\.11\.

[Example 5\.8](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.Thmciexamplered8 "Example 5.8. ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") represented the electrical environment of [Figure 5\.2](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.F2 "Figure 5.2 ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") using propositions\. Using individuals and relations can make the representation more intuitive, because the general knowledge about how switches work can be clearly separated from the knowledge about a specific house\.

To represent this domain, the first step is to decide what individuals exist in the domain\. In what follows, assume that each switch, each light, and each power outlet is an individual\. Each wire between two switches and between a switch and a light is also an individual\. Someone may claim that, in fact, there are pairs of wires joined by connectors and that the electricity flow must obey Kirchhoff’s laws\. Someone else may decide that even that level of abstraction is inappropriate because the flow of electrons should be modeled\. However, an appropriate level of abstraction is one that is useful for the task at hand\. A resident of the house may not know the whereabouts of the connections between the individual strands of wire or even the voltage\. Therefore, let’s assume a flow model of electricity, where power flows from the outside of the house through wires to lights\. This model is appropriate for the task of determining whether a light should be lit or not, but it may not be appropriate for other tasks\.

Next, give names to each individual to which you want to refer\. This is done in [Figure 5\.2](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.F2 "Figure 5.2 ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") by writing the name next to the component\. For example, the individual w0 is the wire between light l1 and switch s2\.

Next, choose which relationships to represent\. Assume the following predicates with their associated intended interpretations:

-   •
    
    l⁢i⁢g⁢h⁢t⁢\(L\) is true if the individual denoted by L is a light\.
    
-   •
    
    l⁢i⁢t⁢\(L\) is true if the light L is lit and emitting light\.
    
-   •
    
    l⁢i⁢v⁢e⁢\(W\) is true if there is power coming into W; that is, W is live\.
    
-   •
    
    u⁢p⁢\(S\) is true if switch S is up\.
    
-   •
    
    d⁢o⁢w⁢n⁢\(S\) is true if switch S is down\.
    
-   •
    
    o⁢k⁢\(E\) is true if E is not faulty; E can be either a circuit breaker or a light\.
    
-   •
    
    c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(X,Y\) is true if component X is connected to Y such that current would flow from Y to X\.
    

At this stage, the computer has not been told anything\. It does not know what the predicates are, let alone what they mean\. It does not know which individuals exist or their names\.

Before anything about the particular house is known, the system can be told general rules such as

|  |
| --- |
| l⁢i⁢t⁢\(L\)←⁢l⁢i⁢g⁢h⁢t⁢\(L\)∧⁢l⁢i⁢v⁢e⁢\(L\)∧⁢o⁢k⁢\(L\)\. |

This means that a light is lit if it has electricity coming in and is not broken\.

Recursive rules let you state what is live from what is connected to what:

|  |
| --- |
| l⁢i⁢v⁢e⁢\(X\)←⁢c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(X,Y\)∧⁢l⁢i⁢v⁢e⁢\(Y\)\. |
| l⁢i⁢v⁢e⁢\(o⁢u⁢t⁢s⁢i⁢d⁢e\)\. |

This specifies that there is electricity coming into the building, and if there is electricity coming into Y and X is connected to Y, then there will be electricity coming into X\. Note that the order of clauses and the order of the elements of the body has no effect on the semantics\.

For the particular house and configuration of components and their connections, the following facts about the world can be told to the computer:

|  |  |  |
| --- | --- | --- |
|  | l⁢i⁢g⁢h⁢t⁢\(l1\)\.l⁢i⁢g⁢h⁢t⁢\(l2\)\.d⁢o⁢w⁢n⁢\(s1\)\.u⁢p⁢\(s2\)\.o⁢k⁢\(c⁢b1\)\.c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(w0,w1\)←⁢u⁢p⁢\(s2\)\.c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(w0,w2\)←⁢d⁢o⁢w⁢n⁢\(s2\)\.c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(w1,w3\)←⁢u⁢p⁢\(s1\)\.c⁢o⁢n⁢n⁢e⁢c⁢t⁢e⁢d⁢\_⁢t⁢o⁢\(w3,o⁢u⁢t⁢s⁢i⁢d⁢e\)←⁢o⁢k⁢\(c⁢b1\)\. |  |

These rules and atomic clauses are all that the computer is told\. It does not know the meaning of these symbols\. However, it can now answer queries about this particular house\.

## 15\.4\.1 Queries with Variables

Queries are used to ask whether some statement is a logical consequence of a knowledge base\. With [propositional queries](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S3.html#SS1 "5.3.1 Queries and Answers ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), a user can only ask yes\-or\-no queries\. Queries with variables allow users to ask for the individuals that make the query true\.

An instance of a query is obtained by substituting terms for the variables in the query\. Each occurrence of a distinct variable in a query must be replaced by the same term; if variable X appears in a formula, each occurrence of X must be replaced by the same term\.

Given a query with free variables, an answer is either an instance of the query that is a logical consequence of the knowledge base, or “n⁢o”, meaning that no instances of the query logically follow from the knowledge base\. Instances of the query are specified by providing values for the variables in the query\. Determining which instances of a query follow from a knowledge base is known as answer extraction\.

An answer of “no” does *not* mean that the query is false in the intended interpretation; it simply means that there is no instance of the query that is a logical consequence\.

% c⁢o⁢u⁢n⁢t⁢r⁢y⁢\(C\) is true if C is a country

> *country\(argentina\)\.*  
> *country\(brazil\)\.*  
> *country\(chile\)\.*  
> *country\(paraguay\)\.*  
> *country\(peru\)\.*  

% a⁢r⁢e⁢a⁢\(C,A\) is true if C is a country and A is its area in square kilometers

> *area\(argentina, 2780400\)\.*  
> *area\(brazil, 8515767\)\.*  
> *area\(chile, 756102\)\.*  
> *area\(paraguay, 406756\)\.*  
> *area\(peru, 1285216\)\.*  

% l⁢a⁢n⁢g⁢u⁢a⁢g⁢e⁢\(C,L\) is true if L is the principal language of country C

> *language\(argentina, spanish\)\.*  
> *language\(brazil, portuguese\)\.*  
> *language\(chile, spanish\)\.*  
> *language\(paraguay, spanish\)\.*  
> *language\(peru, spanish\)\.*  

% b⁢o⁢r⁢d⁢e⁢r⁢s⁢0⁢\(C⁢1,C⁢2\) is true if countries C⁢1 and C⁢2 border each other and C⁢1 is alphabetically before C⁢2

> *borders0\(chile,peru\)\.*  
> *borders0\(argentina,chile\)\.*  
> *borders0\(brazil,peru\)\.*  
> *borders0\(argentina,brazil\)\.*  
> *borders0\(brazil,paraguay\)\.*  
> *borders0\(argentina,paraguay\)\.*  

% b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(C⁢1,C⁢2\) is true if country C⁢1 borders country C⁢2

> *borders\(X,Y\) ← borders0\(X,Y\)\.*  
> *borders\(X,Y\) ← borders0\(Y,X\)\.*  

Figure 15\.2: Some facts about South America

###### Example 15\.12\.

Consider the facts about some of the counties in South America in [Figure 15\.2](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.S4.html#Ch15.F2 "Figure 15.2 ‣ 15.4.1 Queries with Variables ‣ 15.4 Datalog: A Relational Rule Language ‣ Chapter 15 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. The computer knows nothing about geography or South America\. All it knows are the clauses it is given, however it can compute logical consequences\. Note that the constants denoting the countries and languages start with a lower\-case letter, as that is the convention of the language used; English has the opposite convention, where proper nouns start with an upper\-case letter\.

The user can ask the following query:

|  |  |  |
| --- | --- | --- |
|  | ask ⁢l⁢a⁢n⁢g⁢u⁢a⁢g⁢e⁢\(c⁢h⁢i⁢l⁢e,s⁢p⁢a⁢n⁢i⁢s⁢h\)\. |  |

and the answer is *yes*\. The user can ask the query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢l⁢a⁢n⁢g⁢u⁢a⁢g⁢e⁢\(v⁢e⁢n⁢e⁢z⁢u⁢e⁢l⁢a,s⁢p⁢a⁢n⁢i⁢s⁢h\)\. |  |

and the answer is *no\.* This means it is not a logical consequence, not that it is false\. There is not enough information in the database to determine the principal language of v⁢e⁢n⁢e⁢z⁢u⁢e⁢l⁢a\.

The query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢l⁢a⁢n⁢g⁢u⁢a⁢g⁢e⁢\(C,s⁢p⁢a⁢n⁢i⁢s⁢h\)\. |  |

has four answers\. The answer with C\=c⁢h⁢i⁢l⁢e means l⁢a⁢n⁢g⁢u⁢a⁢g⁢e⁢\(c⁢h⁢i⁢l⁢e,s⁢p⁢a⁢n⁢i⁢s⁢h\) is a logical consequence of the clauses\.

The *borders* relation is true of two countries when they share a border\. This relation is symmetric; b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(X,Y\) if and only if b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(Y,X\)\. To represent this, [Figure 15\.2](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.S4.html#Ch15.F2 "Figure 15.2 ‣ 15.4.1 Queries with Variables ‣ 15.4 Datalog: A Relational Rule Language ‣ Chapter 15 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") represents one of the pairs \(arbitrarily, with the alphabetically first one as the first argument\) using b⁢o⁢r⁢d⁢e⁢r⁢s⁢0, and then b⁢o⁢r⁢d⁢e⁢r⁢s is derived from this\. This uses half as many facts as would be if b⁢o⁢r⁢d⁢e⁢r⁢s were represented directly, with the extra cost of two rules\.

The query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢b⁢o⁢r⁢d⁢e⁢r⁢s⁢0⁢\(p⁢a⁢r⁢a⁢g⁢u⁢a⁢y,X\)\. |  |

has no answers\. The query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(p⁢a⁢r⁢a⁢g⁢u⁢a⁢y,X\)\. |  |

has two answers: X\=a⁢r⁢g⁢e⁢n⁢t⁢i⁢n⁢a and X\=b⁢r⁢a⁢z⁢i⁢l\.

The query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(X,Y\)\. |  |

has 12 answers\.

To ask for a country that borders Chile with an area greater than two million square kilometers, one could give the query

|  |  |  |
| --- | --- | --- |
|  | ask ⁢b⁢o⁢r⁢d⁢e⁢r⁢s⁢\(c⁢h⁢i⁢l⁢e,Y\)∧a⁢r⁢e⁢a⁢\(Y,A\)∧A&gt;2000000\. |  |

where &gt; is a predicate that is true if its arguments are numbers and its left argument is greater than its right argument\. As is traditional in mathematics, this predicate is written using infix notation\.

% c⁢a⁢p⁢i⁢t⁢a⁢l⁢\(A,B\) is true if B is the capital city of A

*capital\(argentina, beunos\_aires\)\.*

*capital\(chile, santiago\)\.*

*capital\(peru, lima\)\.*

*capital\(brazil, brasilia\)\.*

*capital\(paraguay, asuncion\)\.*

% n⁢a⁢m⁢e⁢\(E,N\) is true if string N is the name of individual E

*name\(beunos\_aires, ”Buenos Aires”\)\.*

*name\(santiago, ”Santiago”\)\.*

*name\(lima, ”Lima”\)\.*

*name\(brasilia, ”Brasilia”\)\.*

*name\(asuncion, ”Asunción”\)\.*

*name\(argentina, ”Argentina”\)\.*

*name\(chile, ”Chile”\)\.*

*name\(peru, ”Peru”\)\.*

*name\(brazil, ”Brazil”\)\.*

*name\(paraguay, ”Paraguay”\)\.*

Figure 15\.3: Some facts about South American capitals

###### Example 15\.13\.

[Figure 15\.3](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch15.S4.html#Ch15.F3 "Figure 15.3 ‣ 15.4.1 Queries with Variables ‣ 15.4 Datalog: A Relational Rule Language ‣ Chapter 15 Individuals and Relations ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") gives more facts about some South American countries and their capitals\. Note how it distinguishes the name of the country from the country itself\. The constant *chile* denotes the county, and the constant *”Chile”* denotes the string that is the name of the country\. These are very different, for example *”Chile”* is five characters long, whereas *chile* is 4270 kilometers long \(from North to South\)\.

To ask for the name of the capital city of Chile, one would ask

|  |  |  |
| --- | --- | --- |
|  | ask ⁢c⁢a⁢p⁢i⁢t⁢a⁢l⁢\(c⁢h⁢i⁢l⁢e,C\)∧n⁢a⁢m⁢e⁢\(C,N\)\. |  |

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](https://artint.info/)  
Copyright © 2023, [David L\. Poole](https://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](https://cs.ubc.ca/~mack/)\. [https://creativecommons\.org/licenses/by\-nc\-nd/4\.0/](https://creativecommons.org/licenses/by-nc-nd/4.0/)[Creative Commons License](https://i.creativecommons.org/l/by-nc-nd/4.0/80x15.png)  
This work is licensed under a [Creative Commons Attribution\-NonCommercial\-NoDerivatives 4\.0 International License](https://creativecommons.org/licenses/by-nc-nd/4.0/)\.