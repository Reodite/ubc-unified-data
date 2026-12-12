Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

## 5\.2 Propositional Definite Clauses

The language of **propositional definite clauses** is a sublanguage of propositional calculus that does not allow uncertainty or ambiguity\. In this language, propositions have the same meaning as in propositional calculus, but not all compound propositions are allowed in a knowledge base\.

The **syntax** of **propositional definite clauses** is defined as follows:

-   An **atomic proposition** or **atom** is the same as in propositional calculus\.
-   A **body** is an atom or a conjunction of atoms\. Defined recursively, a body is either an atom or of the form *a∧b*, where *a* is an atom and *b* is a body\.
-   A **definite clause** is either an atom *a*, called an **atomic clause**, or of the form *a←b*, called a **rule**, where *a*, the **head**, is an atom and *b* is a body\.
-   A **knowledge base** is a set of definite clauses\.

**Example 5\.4:** The elements of the knowledge base in [Example](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_103.html#kb1-ex) [5\.2](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_103.html#kb1-ex) are all definite clauses\.

The following are *not* definite clauses:

*apple\_is\_eaten ∧bird\_eats\_apple\.*  
*sam\_is\_in\_room ∧night\_time ←switch\_1\_is\_up \.*  
*Apple\_is\_eaten ←Bird\_eats\_apple\.*  
*happy ∨ sad ∨ ¬alive\.*

The third proposition is not a definite clause because an atom must start with a lower\-case letter\.

Note that a definite clause is a restricted form of a [clause](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_81.html#clause-defn)\. For example, the definite clause

> *a ←b ∧c ∧d\.*

is equivalent to the clause

> *a ∨ ¬b ∨ ¬c ∨ ¬d\.*

In general, a definite clause is equivalent to a clause with exactly one positive literal \(non\-negated atom\)\. Propositional definite clauses cannot represent disjunctions of atoms \(e\.g\., *a∨b*\) or disjunctions of negated atoms \(e\.g\., *¬c ∨¬d*\)\.

**Example 5\.5:** Consider how to axiomatize the electrical environment of [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_106.html#power-copy) [5\.2](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_106.html#power-copy) following the methodology for the [user's view of semantics](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_104.html)\. This axiomatization will allow us to simulate the electrical system\. It will be expanded in later sections to let us diagnose faults based on observed symptoms\.

---

[figures/ch05/powerl\.gif](https://www.cs.ubc.ca/%7Epoole/aibook/figures/ch05/powerl.gif)

Figure 5\.2: An electrical environment with components named

---

Assume the representation will be used to determine whether lights are on or off, based on switch positions and the status of circuit breakers, and, eventually, to be able to diagnose what is wrong with wires, switches, and circuit breakers if something unexpected is observed\. Assume you are not concerned here with the color of the wires, the design of the switches, the length or weight of the wire, the date of manufacture of the lights and the wires, or any of the other myriad of detail one could imagine about the domain\.

We must choose a level of abstraction\. The aim is to represent the domain at the most general level that will enable the diagnostic assistant to solve the problems it must solve\. We also want to represent the domain at a level that the agent will have information about\. For example, we could represent the actual voltages and currents, but exactly the same reasoning would be done if this were a 12\-volt DC system or a 120\-volt AC system; the voltages and frequencies are irrelevant for questions about how switches affect whether lights are on\. Instead, we represent this domain at a commonsense level that non\-electricians may use to describe the domain, in terms of wires being live and currents flowing from the outside through wires to the lights, and that circuit breakers and light switches connect wires if they are turned on and working\. We have to choose what to represent\. Suppose we want to represent propositions about whether lights are lit, whether wires are live, whether switches are up or down, and whether components are broken\.

We then choose atoms with a specific meaning in the world\. We can use descriptive names for these, such as *up\_s\[subscript: 2\]* to represent whether switch *s\[subscript: 2\]* is up and *live\_l\[subscript: 1\]* to represent whether light *l\[subscript: 1\]* is live \(i\.e\., has power coming into it\)\. The computer does not know the meaning of these names and does not have access to the components of the atom's name\.

At this stage, we have not told the computer anything\. It does not know what the atoms are, let alone what they mean\.

Once we have decided which symbols to use and what they mean, we tell the system, using definite clauses, background knowledge about what is true in the world\. The simplest forms of definite clauses are those without bodies \- the atomic clauses \- such as

*light\_l\[subscript: 1\]\.*  
*light\_l\[subscript: 2\]\.*  
*ok\_l\[subscript: 1\]\.*  
*ok\_l\[subscript: 2\]\.*  
*ok\_cb\[subscript: 1\]\.*  
*ok\_cb\[subscript: 2\]\.*  
*live\_outside\.*

The designer may look at part of the domain and know that light *l\[subscript: 1\]* is live if wire *w\[subscript: 0\]* is live, because they are connected together, but may not know if *w\[subscript: 0\]* is live\. Such knowledge is expressible in terms of rules:

*live\_l\[subscript: 1\] ←live\_w\[subscript: 0\]\.*  
*live\_w\[subscript: 0\] ←live\_w\[subscript: 1\] ∧up\_s\[subscript: 2\]\.*  
*live\_w\[subscript: 0\] ←live\_w\[subscript: 2\] ∧down\_s\[subscript: 2\]\.*  
*live\_w\[subscript: 1\] ←live\_w\[subscript: 3\] ∧up\_s\[subscript: 1\]\.*  
*live\_w\[subscript: 2\] ←live\_w\[subscript: 3\] ∧down\_s\[subscript: 1\]\.*  
*live\_l\[subscript: 2\] ←live\_w\[subscript: 4\]\.*  
*live\_w\[subscript: 4\] ←live\_w\[subscript: 3\] ∧up\_s\[subscript: 3\]\.*  
*live\_p\[subscript: 1\] ←live\_w\[subscript: 3\]\.*  
*live\_w\[subscript: 3\] ←live\_w\[subscript: 5\] ∧ok\_cb\[subscript: 1\]\.*  
*live\_p\[subscript: 2\] ←live\_w\[subscript: 6\]\.*  
*live\_w\[subscript: 6\] ←live\_w\[subscript: 5\] ∧ok\_cb\[subscript: 2\]\.*  
*live\_w\[subscript: 5\] ←live\_outside\.*  
*lit\_l\[subscript: 1\] ←light\_l\[subscript: 1\] ∧live\_l\[subscript: 1\] ∧ok\_l\[subscript: 1\]\.*  
*lit\_l\[subscript: 2\] ←light\_l\[subscript: 2\] ∧live\_l\[subscript: 2\] ∧ok\_l\[subscript: 2\]\.*

At run time, the user is able to input the observations of the current switch positions, such as

*down\_s\[subscript: 1\]\.*  
*up\_s\[subscript: 2\]\.*  
*up\_s\[subscript: 3\]\.*

The knowledge base consists of all of the definite clauses, whether specified as background knowledge or as observations\.

-   [5\.2\.1 Questions and Answers](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_107.html)
-   [5\.2\.2 Proofs](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_108.html)
    -   [5\.2\.2\.1 Bottom\-Up Proof Procedure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_109.html)
    -   [5\.2\.2\.2 Top\-Down Proof Procedure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_110.html)