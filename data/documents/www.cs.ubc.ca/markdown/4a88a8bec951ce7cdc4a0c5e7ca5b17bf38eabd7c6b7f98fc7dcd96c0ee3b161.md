# [Artificial  
Intelligence 2E](https://www.cs.ubc.ca/~poole/aibook/2e/index.html)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch14\.S2\.SS2\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S2.SS2.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch14\.S2\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S2.html)[Up](https://www.cs.ubc.ca/~poole/aibook/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/2e/html2e/ArtInt2e\.Ch14\.S3\.html](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S3.html)[Next](https://www.cs.ubc.ca/~poole/aibook/images/arrow-right.gif)

-   [Home](https://www.cs.ubc.ca/~poole/aibook/index.html)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.html)

The third edition of [Artificial Intelligence: foundations of computational agents](https://artint.info/), Cambridge University Press, 2023 is now available \(including [full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

# 14\.2\.3 Classes

Typically, you know more about a domain than a database of facts; you know general rules from which other facts can be derived\. Which facts are explicitly given and which are derived is a choice to be made when designing and building a knowledge base\.

Primitive knowledge is knowledge that is specifies explicitly in terms of facts\. Derived knowledge is knowledge that can be inferred from other knowledge\. Derived knowledge is typically specified using rules\.

The use of rules allows for a more compact representation of knowledge\. Derived relations allow for conclusions to be drawn from observations of the domain\. This is important because you do not directly observe everything about a domain\. Much of what is known about a domain is inferred from the observations and more general knowledge\.

A standard way to use derived knowledge is to put individuals into classes, and then give general properties to classes so that individuals inherit the properties of classes\. Grouping individuals into classes enables a more concise representation because the members of a class can share the attributes they have in common \(see the box\)\. This is the same issue that was discussed in the context of [probabilistic classifiers](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch10.S1.SS2.html "10.1.2 Probabilistic Classifiers ‣ 10.1 Probabilistic Learning ‣ Chapter 10 Learning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.

A class is the set of those actual and potential individuals that would be members of the class\. This is typically an intensional set, defined by a characteristic function that is true of members of the set and false of other individuals\. The alternative to an intensional set is an extensional set, which is defined by listing its elements\.

For example, the class c⁢h⁢a⁢i⁢r is the set of all things that would be chairs\. We do not want the definition to be the set of things that are chairs, because chairs that have not yet been built also fall into the class of chairs\. We do not want two classes to be equivalent just because they have the same members\. For example, the class of green unicorns and the class of chairs that are exactly 124 meters high are different classes, even though they may contain the same elements; they are both empty\. A 124 meter high chair would not be a green unicorn\.

The definition of class allows any set that can be described to be a class\. For example, the set consisting of the number 17, the Tower of London, and the Prime Minister of Canada’s left foot may be a class, but it is not very useful\. A natural kind is a class such that describing individuals using the class is more succinct than describing individuals without the class\. For example, “mammal” is a natural kind, because describing the common attributes of mammals makes a knowledge base that uses “mammal” more succinct than one that does not use “mammal” and instead repeats the attributes for every individual\.

Class S is a subclass of class C means that S is a subset of C\. That is, every individual of type S is of type C\.

###### Example 14\.8\.

Example [14\.7](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S2.SS2.html#Ch14.Thmciexamplered7 "Example 14.7. ‣ 14.2.2 Graphical Representations ‣ 14.2 Flexible Representations ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition") explicitly specified that the logo for computer c⁢o⁢m⁢p⁢\_⁢2347 was a lemon icon\. You may, however, know that all Lemon brand computers have this logo\. An alternative representation is to associate the logo with l⁢e⁢m⁢o⁢n⁢\_⁢c⁢o⁢m⁢p⁢u⁢t⁢e⁢r and derive the logo of c⁢o⁢m⁢p⁢\_⁢2347\. The advantage of this representation is that if you find another Lemon brand computer, you can infer its logo\. Similarly each Lemon Laptop 10000 may weigh 1\.1 kg\.

An extended example is shown in [Figure 14\.2](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S2.SS3.html#Ch14.F2 "Figure 14.2 ‣ 14.2.3 Classes ‣ 14.2 Flexible Representations ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition"), where the shaded rectangles are classes, and arcs from classes are not the properties of the class but properties of the members of the class\. The class of Lemon laptop 10000s would weigh much more than 1\.1 kg\.

[Image](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/x471.png)

Figure 14\.2: A semantic network allowing inheritance\. Shaded nodes are classes\.

The relationship between types and subclasses can be written as a definite clause:

|  |  |  |
| --- | --- | --- |
|  | p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,C\)← |  |
|  |     p⁢r⁢o⁢p⁢\(S,s⁢u⁢b⁢C⁢l⁢a⁢s⁢s⁢O⁢f,C\)∧ |  |
|  |     p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,S\)\. |  |

You can treat t⁢y⁢p⁢e and s⁢u⁢b⁢C⁢l⁢a⁢s⁢s⁢O⁢f as special properties that allow property inheritance\. Property inheritance occurs when a value for a property is specified at the class level and inherited by the members of the class\. If all members of class c have value v for property p, this can be written in Datalog as

|  |  |  |
| --- | --- | --- |
|  | p⁢r⁢o⁢p⁢\(I⁢n⁢d,p,v\)← |  |
|  |     p⁢r⁢o⁢p⁢\(I⁢n⁢d,t⁢y⁢p⁢e,c\)\. |  |

which, together with the aforementioned rule that relates types and subclasses, can be used for property inheritance\.

###### Example 14\.9\.

All Lemon computers have a lemon icon as a logo and have color yellow and color green \(see the l⁢o⁢g⁢o and c⁢o⁢l⁢o⁢r arcs in [Figure 14\.2](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch14.S2.SS3.html#Ch14.F2 "Figure 14.2 ‣ 14.2.3 Classes ‣ 14.2 Flexible Representations ‣ Chapter 14 Ontologies and Knowledge-Based Systems ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\)\. All Lemon laptops 10000 have a weight of 1\.1 kg\. Lemon laptop 10000 is a subclass of Lemon computers\. Computer c⁢o⁢m⁢p⁢\_⁢2347 is a Lemon laptop 10000\. This knowledge can be represented by the following Datalog program:

|  |  |  |
| --- | --- | --- |
|  | p⁢r⁢o⁢p⁢\(X,h⁢a⁢s⁢\_⁢l⁢o⁢g⁢o,l⁢e⁢m⁢o⁢n⁢\_⁢i⁢c⁢o⁢n\)← |  |
|  |     p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,l⁢e⁢m⁢o⁢n⁢\_⁢c⁢o⁢m⁢p⁢u⁢t⁢e⁢r\)\. |  |
|  | p⁢r⁢o⁢p⁢\(X,h⁢a⁢s⁢\_⁢c⁢o⁢l⁢o⁢r,g⁢r⁢e⁢e⁢n\)← |  |
|  |     p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,l⁢e⁢m⁢o⁢n⁢\_⁢c⁢o⁢m⁢p⁢u⁢t⁢e⁢r\)\. |  |
|  | p⁢r⁢o⁢p⁢\(X,h⁢a⁢s⁢\_⁢c⁢o⁢l⁢o⁢r,y⁢e⁢l⁢l⁢o⁢w\)← |  |
|  |     p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,l⁢e⁢m⁢o⁢n⁢\_⁢c⁢o⁢m⁢p⁢u⁢t⁢e⁢r\)\. |  |
|  | p⁢r⁢o⁢p⁢\(X,w⁢e⁢i⁢g⁢h⁢t⁢\_⁢k⁢g,1\.1\)← |  |
|  |     p⁢r⁢o⁢p⁢\(X,t⁢y⁢p⁢e,l⁢e⁢m⁢o⁢n⁢\_⁢l⁢a⁢p⁢t⁢o⁢p⁢\_⁢10000\)\. |  |
|  | p⁢r⁢o⁢p⁢\(l⁢e⁢m⁢o⁢n⁢\_⁢l⁢a⁢p⁢t⁢o⁢p⁢\_⁢10000,s⁢u⁢b⁢C⁢l⁢a⁢s⁢s⁢O⁢f,l⁢e⁢m⁢o⁢n⁢\_⁢c⁢o⁢m⁢p⁢u⁢t⁢e⁢r\)\. |  |
|  | p⁢r⁢o⁢p⁢\(c⁢o⁢m⁢p⁢\_⁢2347,t⁢y⁢p⁢e,l⁢e⁢m⁢o⁢n⁢\_⁢l⁢a⁢p⁢t⁢o⁢p⁢\_⁢10000\)\. |  |

From this Datalog program, and the clause involving s⁢u⁢b⁢C⁢l⁢a⁢s⁢s⁢O⁢f above, the logo, colors and weight of c⁢o⁢m⁢p⁢\_⁢2347 can be derived\. With the structured representation, to incorporate a new Lemon Laptop 10000, you only declare that it is a Lemon laptop 10000 and the colors, logo and weight can be derived through inheritance\.

Some general guidelines are useful for deciding what should be primitive and what should be derived:

-   •
    
    When associating an attribute with an individual, select the most general class C that the individual is in, where all members of C have that attribute, and associate the attribute with class C\. Inheritance can be used to derive the attribute for the individual and all other members of class C\. This representation methodology tends to make knowledge bases more concise, and it means that it is easier to incorporate new individuals because members of C automatically inherit the attribute\.
    
-   •
    
    Do not associate a contingent attribute of a class with the class\. A contingent attribute is one whose value changes when circumstances change\. For example, it may be true of the current computer environment that all of the computers come in cardboard boxes\. However, it may not be a good idea to put that as an attribute of the c⁢o⁢m⁢p⁢u⁢t⁢e⁢r class, because it would not be expected to be true as other computers are bought\.
    
-   •
    
    Axiomatize in the [causal direction](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S8.html "5.8 Causal Models ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\. If a choice exists between making the cause primitive or the effect primitive, make the cause primitive\. The information is then more likely to be stable when the domain changes\. See [Example 5\.36](https://www.cs.ubc.ca/~poole/aibook/2e/html2e/ArtInt2e.Ch5.S8.html#Ch5.Thmciexamplered36 "Example 5.36. ‣ 5.8 Causal Models ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 2nd Edition")\.
    

Classes in Knowledge Bases and Object\-Oriented Programming

The use of “individuals” and “classes” in knowledge\-based systems is very similar to the use of “objects” and “classes” in object\-oriented programming \(OOP\) languages such as Smalltalk, Python or Java\. This should not be too surprising because they have an interrelated history\. But there are important differences that tend to make the direct analogy often more confusing than helpful:

-   •
    
    Objects in OOP are computational objects; they are data structures and associated programs\. A “person” object in Java is not a person\. However, individuals in a knowledge base \(KB\) are \(typically\) things in the real world\. A “person” individual in a KB can be a real person\. A “chair” individual can be a real chair you can actually sit in; it can hurt you if you bump into it\. You can send a message to, and get answers from, a “chair” object in Java, whereas a chair in the real world tends to ignore what you tell it\. A KB is not typically used to interact with a chair, but to reason about a chair\. A real chair stays where it is unless it is moved by a physical agent\.
    
-   •
    
    In a KB, a representation of an object is only an approximation at one \(or a few\) levels of abstraction\. Real objects tend to be much more complicated than what is represented\. You typically do not represent the individual fibers in the fabric of a chair\. In an OOP system, there are only the represented properties of an object\. The system can know everything about a Java object, but not about a real individual\.
    
-   •
    
    The class structure of Java is intended to represent designed objects\. A systems analyst or a programmer gets to create a design\. For example, in Java, an object is only a member of one lowest\-level class\. There is no multiple inheritance\. Real objects are not so well behaved\. The same person could be a football coach, a mathematician, and a mother\.
    
-   •
    
    A computer program cannot be uncertain about its data structures; it has to select particular data structures to use\. However, you can be uncertain about the types of things in the world\.
    
-   •
    
    The representations in a KB do not actually do anything\. In an OOP system, objects do computational work\. In a KB, they just represent – that is, they just refer to objects in the world\.
    
-   •
    
    While an object\-oriented modeling language, like UML, may be used for representing KBs, it may not be the best choice\. A good OO modeling tool has facilities to help build good designs\. However, the world being modeled may not have a good design at all\. Trying to force a good design paradigm on a messy world may not be productive\.
    

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](http://artint.info/)  
This online version is free to view and download for personal use only\. The text is not for re\-distribution, re\-sale or use in derivative works\. Copyright © 2017, [David L\. Poole](http://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](http://cs.ubc.ca/~mack/)\. This book is published by [Cambridge University Press](http://www.cambridge.org/9781107195394)\.