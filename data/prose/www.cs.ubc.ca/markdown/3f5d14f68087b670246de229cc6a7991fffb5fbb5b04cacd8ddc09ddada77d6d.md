Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

## 5\.5 Complete Knowledge Assumption

A database is often complete in the sense that anything not stated is *false*\.

**Example 5\.24:** You may want the user to specify which switches are up and which circuit breakers are broken so that the system can conclude that any switch not mentioned as up is down and any circuit breaker not specified as broken is okay\. Thus, down is the default value of switches, and okay is the default value for circuit breakers\. It is easier for users to communicate using defaults than it is to specify the seemingly redundant information about which switches are down and which circuit breakers are okay\. To reason with such defaults, an agent must assume it has complete knowledge; a switch's position is not mentioned because it is down, not because the agent does not know whether it is up or down\.

The given definite\-clause logic does not allow the derivation of a conclusion from a lack of knowledge or a failure to prove\. It does not assume that the knowledge is complete\. In particular, the negation of an atom can never be a logical consequence of a definite\-clause knowledge base\.

The **complete knowledge assumption** assumes that, for every atom, the clauses with the atom as the head cover all the cases when the atom is true\. Under this assumption, an agent can conclude that an atom is false if it cannot derive that the atom is true\. This is also called the **closed\-world assumption**\. It can be contrasted with the **open\-world assumption**, which is that the agent does not know everything and so cannot make any conclusions from a lack of knowledge\. The closed\-world assumption requires that everything relevant about the world be known to the agent\.

When there are rules for an atom, the assumption is that the rules for each atom cover all of the cases where the atom is true\. In particular, suppose the rules for atom *a* are

*a←b\[subscript: 1\]\.*  
     *\.\.\.*  
*a←b\[subscript: n\]\.*

where an atomic clause *a* is the rule *a ←true*\. The complete knowledge assumption says that if *a* is *true* in some interpretation then one of the *b\[subscript: i\]* must be *true* in that interpretation; that is,

*a→b\[subscript: 1\]∨ \.\.\.∨ b\[subscript: n\]\.*

Because the clauses defining *a* are equivalent to

*a←b\[subscript: 1\]∨ \.\.\.∨ b\[subscript: n\],*

the meaning of the clauses can be seen as the conjunction of these two propositions, namely, the equivalence:

*a↔b\[subscript: 1\]∨ \.\.\.∨ b\[subscript: n\],*

where *↔* is read as "if and only if" \(see [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_103.html#truthtablefig) [5\.1](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_103.html#truthtablefig)\)\. This equivalence is called **Clark's completion** of the clauses for *a*\. Clark's completion of a knowledge base is the completion for each atom in the knowledge base\.

Clark's completion means that if there are no rules for an atom *a*, the completion of this atom is *a↔false*, which means that *a* is false\.

**Example 5\.25:** Consider the following clauses from [Example](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#powerl-ex1) [5\.5](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#powerl-ex1):

*down\_s\[subscript: 1\]\.*  
*up\_s\[subscript: 2\]\.*  
*live\_l\[subscript: 1\] ←live\_w\[subscript: 0\]\.*  
*live\_w\[subscript: 0\] ←live\_w\[subscript: 1\] ∧up\_s\[subscript: 2\]\.*  
*live\_w\[subscript: 0\] ←live\_w\[subscript: 2\] ∧down\_s\[subscript: 2\]\.*  
*live\_w\[subscript: 1\] ←live\_w\[subscript: 3\] ∧up\_s\[subscript: 1\]\.*

Suppose that these are the only clauses for the atoms in the heads of these clauses, and there are no clauses for *up\_s\[subscript: 1\]* or *down\_s\[subscript: 2\]*\. The completion of these atoms is

*down\_s\[subscript: 1\] ↔true\.*  
*up\_s\[subscript: 1\] ↔false\.*  
*up\_s\[subscript: 2\] ↔true\.*  
*down\_s\[subscript: 2\] ↔false\.*  
*live\_l\[subscript: 1\] ↔live\_w\[subscript: 0\]\.*  
*live\_w\[subscript: 0\] ↔\(live\_w\[subscript: 1\] ∧up\_s\[subscript: 2\]\) ∨\(live\_w\[subscript: 2\] ∧down\_s\[subscript: 2\]\)\.*  
*live\_w\[subscript: 1\] ↔live\_w\[subscript: 3\] ∧up\_s\[subscript: 1\]\.*

This implies that *up\_s\[subscript: 1\]* is false, and *live\_w\[subscript: 1\]* is false\.

With the completion, the system can derive negations, and so it is useful to extend the language to allow negations in the body of clauses\. A **literal** is either an atom or the negation of an atom\. The definition of a [definite clause](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#definite-clause) can be extended to allow literals in the body rather than just atoms\. We write the negation of atom *a* under the complete knowledge assumption as *∼a* to distinguish it from classical negation that does not assume the completion\. This negation is often called **negation as failure**\.

Under negation as failure, body *g* is a consequence of the knowledge base *KB* if *KB' [\|\=](https://www.cs.ubc.ca/~poole/aibook/html1e/symbols/models.gif) g*, where *KB'* is Clark's completion of *KB*\. A negation *∼a* in the body of a clause or the query becomes *¬a* in the completion\. That is, a query following from a knowledge base under the complete knowledge assumption means that the query is a logical consequence of the completion of the knowledge base\.

**Example 5\.26:** Consider the axiomatization of [Example](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#powerl-ex1) [5\.5](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#powerl-ex1)\. Representing a domain can be made simpler by expecting the user to tell the system only what switches are up and by the system concluding that a switch is down if it has not been told the switch is up\. This can be done by adding the following rules:

*down\_s\[subscript: 1\] ←∼up\_s\[subscript: 1\]\.*  
*down\_s\[subscript: 2\] ←∼up\_s\[subscript: 2\]\.*  
*down\_s\[subscript: 3\] ←∼up\_s\[subscript: 3\]\.*

Similarly, the system may conclude that the circuit breakers are okay unless it has been told they are broken:

*ok\_cb\[subscript: 1\] ←∼broken\_cb\[subscript: 1\]\.*  
*ok\_cb\[subscript: 2\] ←∼broken\_cb\[subscript: 2\]\.*

Although this may look more complicated than the previous representation, it means that is it easier for the user to specify what is occurring in a particular situation\. The user has to specify only what is up and what is broken\. This may save time if being down is normal for switches and being okay is normal for circuit breakers\.

To represent the state of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#power-copy) [5\.2](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_106.html#power-copy), the user specifies

*up\_s\[subscript: 2\]\.*  
*up\_s\[subscript: 3\]\.*

The system can infer that *s\[subscript: 1\]* must be down and both circuit breakers are okay\.

The completion of the knowledge base is

*down\_s\[subscript: 1\] ↔¬up\_s\[subscript: 1\]\.*  
*down\_s\[subscript: 2\] ↔¬up\_s\[subscript: 2\]\.*  
*down\_s\[subscript: 3\] ↔¬up\_s\[subscript: 3\]\.*  
*ok\_cb\[subscript: 1\] ↔¬broken\_cb\[subscript: 1\]\.*  
*ok\_cb\[subscript: 2\] ↔¬broken\_cb\[subscript: 2\]\.*  
*up\_s\[subscript: 1\]↔false\.*  
*up\_s\[subscript: 2\] ↔true\.*  
*up\_s\[subscript: 3\] ↔true\.*  
*broken\_cb\[subscript: 1\]↔false\.*  
*broken\_cb\[subscript: 2\]↔false\.*

Notice that atoms in bodies of clauses but not in the head of any clauses are false in the completion\.

Recall that a knowledge base is [**acyclic**](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_120.html#acyclic-defn) if there is an assignment of natural numbers \(non\-negative integers\) to the atoms so that the atoms in the body of a clause are assigned a lower number than the atom in the head\. With negation as failure, non\-acyclic knowledge bases become semantically problematic\.

The following knowledge base is not acyclic:

*a ←∼b\.*  
*b ←∼a\.*

Clark's completion of this knowledge base is equivalent to *a ↔¬b*, which just specifies that *a* and *b* have different truth values but not which one is true\.

The following knowledge base is not acyclic:

*a ←∼a\.*

Clark's completion of this knowledge base is *a ↔¬a*, which is logically inconsistent\.

Clark's completion of an acyclic knowledge base is always consistent and always gives a truth value to each atom\. For the rest of this chapter, we assume that the knowledge bases are acyclic\.

-   [5\.5\.1 Non\-monotonic Reasoning](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_129.html)
-   [5\.5\.2 Proof Procedures for Complete Knowledge](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_130.html)
    -   [5\.5\.2\.1 Bottom\-Up Procedure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_131.html)
    -   [5\.5\.2\.2 Top\-Down Negation\-as\-Failure Procedure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_132.html)