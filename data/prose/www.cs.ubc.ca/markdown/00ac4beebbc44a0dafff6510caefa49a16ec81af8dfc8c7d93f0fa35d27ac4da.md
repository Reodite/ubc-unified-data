David L\. Poole &amp; Alan K\. Mackworth

# [Artificial  
Intelligence 3E](https://artint.info/)

foundations of computational agents

[https://www\.cs\.ubc\.ca/%7Epoole/aibook/3e/html/ArtInt3e\.Ch5\.S4\.html](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S4.html)[Previous](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/3e/html/ArtInt3e\.Ch5\.html](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.html)[Up](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/%7Epoole/aibook/3e/html/ArtInt3e\.Ch5\.S6\.html](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S6.html)[Next](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/images/arrow-right.gif)

-   [Home](https://artint.info/)
-   [Index](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.idx.html)
-   [Contents](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.html)

# 5\.5 Knowledge\-Level Debugging

The explicit use of semantics allows explanation and debugging at the [knowledge level](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch1.S6.html#I7.i1 "1st item ‣ 1.6.4 Representations ‣ 1.6 Designing Agents ‣ Chapter 1 Artificial Intelligence and Agents ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. To make a system usable by people, the system cannot just give an answer and expect the user to believe it\. Consider the case of a system advising doctors who are legally responsible for the treatment that they carry out based on the diagnosis\. The doctors must be convinced that the diagnosis is appropriate\. The system must be able to justify that its answer is correct\. The same mechanism can be used to explain how the system found a result and to debug the knowledge base; a good explanation should convince someone there are no bugs\.

Knowledge\-level debugging is the process of finding errors in knowledge bases with reference only to what the symbols mean and what is true in the world, not the reasoning steps\.

Three types of non\-syntactic errors arise in rule\-based systems:

-   •
    
    An incorrect answer is produced; that is, some atom that is false in the intended interpretation was derived\.
    
-   •
    
    An answer that was not produced; that is, the proof failed on a particular true atom when it should have succeeded\.
    
-   •
    
    The program gets into an infinite loop\. These can be handled for the top\-down proof procedure in a similar way to [cycle pruning](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch3.S7.html#SS1 "3.7.1 Cycle Pruning ‣ 3.7 Pruning the Search Space ‣ Chapter 3 Searching for Solutions ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), but where only the selected atoms need to be checked for cycles, and not the whole answer clause\. The bottom\-up proof procedure never gets into an infinite loop\.
    

Ways to debug the first two of these types of error are examined below\.

## 5\.5\.1 Incorrect Answers

An incorrect answer, or false\-positive error, is an answer that has been proved yet is false in the intended interpretation\. An incorrect answer is only produced by a sound proof procedure if a false clause was used in the proof\. The aim is to find a false clause from an incorrect answer\.

Suppose atom g was proved yet is false in the intended interpretation\. There must be a clause g←⁢a1∧⁢⋯∧⁢ak in the knowledge base that was used to prove g\. Either all of the ai are true, in which case the buggy clause has been found, or one of the ai is false\. This ai can be debugged in the same way\.

This leads to an algorithm, presented in [Figure 5\.6](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S5.html#Ch5.F6 "Figure 5.6 ‣ 5.5.1 Incorrect Answers ‣ 5.5 Knowledge-Level Debugging ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") to debug false positives\. It can find a false clause in a knowledge base when an atom that is false in the intended interpretation is derived\. It only requires the person debugging the knowledge base to be able to answer true–false questions\.

1: procedure Debug\_false\(g,K⁢B\)

2:   Inputs

3:    K⁢B a knowledge base

4:    g an atom: K⁢B⊢g and g is false in intended interpretation   

5:   Output

6:    clause in K⁢B that is false

7:   Find the definite clause g←⁢a0∧⁢…∧⁢ak∈K⁢B used to prove g

8:   Present the rule to the user and ask if each ai is true

9:   if user specifies ai is false then

10:    return D⁢e⁢b⁢u⁢g⁢\_⁢f⁢a⁢l⁢s⁢e⁢\(ai,K⁢B\)

11:   else if user specifies all ai are true then

12:    return g←⁢a0∧⁢…∧⁢ak   

Figure 5\.6: An algorithm to debug false positive answers

###### Example 5\.15\.

Consider [Example 5\.8](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.Thmciexamplered8 "Example 5.8. ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), involving the electrical domain, but assume there is a bug in the knowledge base\. Suppose that the domain expert or user had inadvertently said that whether w1 is connected to w3 depends on the status of s3 instead of s1 \(see [Figure 5\.2](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.F2 "Figure 5.2 ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\)\. Thus, the knowledge includes the following incorrect rule:

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢w1←⁢l⁢i⁢v⁢e⁢\_⁢w3∧⁢u⁢p⁢\_⁢s3 |

instead of the rule with u⁢p⁢\_⁢s1\. All of the other axioms are the same as in Example [5\.8](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.Thmciexamplered8 "Example 5.8. ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. The atom l⁢i⁢t⁢\_⁢l1 can be derived, which is false in the intended interpretation\.

The atom l⁢i⁢t⁢\_⁢l1 was derived using the following rule:

|  |
| --- |
| l⁢i⁢t⁢\_⁢l1←⁢l⁢i⁢g⁢h⁢t⁢\_⁢l1∧⁢l⁢i⁢v⁢e⁢\_⁢l1∧⁢o⁢k⁢\_⁢l1\. |

The atoms l⁢i⁢g⁢h⁢t⁢\_⁢l1 and o⁢k⁢\_⁢l1 are true in the intended interpretation, but l⁢i⁢v⁢e⁢\_⁢l1 is false in the intended interpretation\. The rule used to derive this atom is

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢l1←⁢l⁢i⁢v⁢e⁢\_⁢w0\. |

The atom l⁢i⁢v⁢e⁢\_⁢w0 is false in the intended interpretation\. It was proved using the clause

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢w0←⁢u⁢p⁢\_⁢s2∧⁢l⁢i⁢v⁢e⁢\_⁢w1\. |

The atom l⁢i⁢v⁢e⁢\_⁢w1 is false in the intended interpretation, and was proved using the clause

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢w1←⁢u⁢p⁢\_⁢s3∧⁢l⁢i⁢v⁢e⁢\_⁢w3\. |

Both elements of the body are true in the intended interpretation, so this is a buggy rule\.

## 5\.5\.2 Missing Answers

The second type of error occurs when an expected answer is not produced\. This manifests itself by a failure when an answer is expected\. An atom g that is true in the domain, but is not a consequence of the knowledge base, is a false\-negative error\. The preceding algorithm does not work in this case; there is no proof\.

An appropriate answer is not produced only if a definite clause or clauses are missing from the knowledge base\. By knowing the intended interpretation of the symbols and by knowing what queries should succeed \(i\.e\., what is true in the intended interpretation\), a domain expert can debug a missing answer\. [Figure 5\.7](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S5.html#Ch5.F7 "Figure 5.7 ‣ 5.5.2 Missing Answers ‣ 5.5 Knowledge-Level Debugging ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") shows how to debug false negatives\. Given g, a true atom for which there is no proof, it returns an atom for which there is a missing clause \(or clauses\)\.

1: procedure Debug\_missing\(g,K⁢B\)

2:   Inputs

3:    K⁢B a knowledge base

4:    g an atom: K⁢B⊬g and g is true in the intended interpretation   

5:   Output

6:    atom for which there is a clause missing

7:   if there is a definite clause g←⁢a1∧⁢…∧⁢ak∈K⁢B

8:                   such that all ai are true in the intended interpretation then

9:    select ai that cannot be proved

10:    return D⁢e⁢b⁢u⁢g⁢\_⁢m⁢i⁢s⁢s⁢i⁢n⁢g⁢\(ai,K⁢B\)

11:   else

12:    return g   

Figure 5\.7: An algorithm for debugging missing answers \(false negatives\)

It searches the space of plausible proofs until it finds an atom where there is no appropriate clause in the knowledge base\.

###### Example 5\.16\.

Suppose that, for the axiomatization of the electrical domain in [Example 5\.8](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.Thmciexamplered8 "Example 5.8. ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), the world of [Figure 5\.2](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.F2 "Figure 5.2 ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") actually had s2 down\. Thus, it is missing the definite clause specifying that s2 is down\. The axiomatization of Example [5\.8](https://www.cs.ubc.ca/%7Epoole/aibook/3e/html/ArtInt3e.Ch5.S3.html#Ch5.Thmciexamplered8 "Example 5.8. ‣ 5.3 Propositional Definite Clauses ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") fails to prove l⁢i⁢t⁢\_⁢l1 when it should succeed\. Consider how to find the bug\.

There is one clause with l⁢i⁢t⁢\_⁢l1 in the head:

|  |
| --- |
| l⁢i⁢t⁢\_⁢l1←⁢l⁢i⁢g⁢h⁢t⁢\_⁢l1∧⁢l⁢i⁢v⁢e⁢\_⁢l1∧⁢o⁢k⁢\_⁢l1\. |

All of the elements of the body are true\. The atoms l⁢i⁢g⁢h⁢t⁢\_⁢l1 and o⁢k⁢\_⁢l1 can both be proved, but l⁢i⁢v⁢e⁢\_⁢l1 fails, so the algorithm recursively debugs this atom\. There is one rule with l⁢i⁢v⁢e⁢\_⁢l1 in the head:

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢l1←⁢l⁢i⁢v⁢e⁢\_⁢w0\. |

The atom l⁢i⁢v⁢e⁢\_⁢w0 is true in the intended interpretation and cannot be proved\. The clauses for l⁢i⁢v⁢e⁢\_⁢w0 are

|  |
| --- |
| l⁢i⁢v⁢e⁢\_⁢w0←⁢l⁢i⁢v⁢e⁢\_⁢w1∧⁢u⁢p⁢\_⁢s2\. |
| l⁢i⁢v⁢e⁢\_⁢w0←⁢l⁢i⁢v⁢e⁢\_⁢w2∧⁢d⁢o⁢w⁢n⁢\_⁢s2\. |

The user can determine that the body of the second rule is true\. There is a proof for l⁢i⁢v⁢e⁢\_⁢w2\. There are no clauses for d⁢o⁢w⁢n⁢\_⁢s2, so this atom is returned\. The correction is to add an appropriate clause, by stating it as a fact or providing a rule for it\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](https://artint.info/)  
Copyright © 2023, [David L\. Poole](https://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](https://cs.ubc.ca/~mack/)\. [https://creativecommons\.org/licenses/by\-nc\-nd/4\.0/](https://creativecommons.org/licenses/by-nc-nd/4.0/)[Creative Commons License](https://i.creativecommons.org/l/by-nc-nd/4.0/80x15.png)  
This work is licensed under a [Creative Commons Attribution\-NonCommercial\-NoDerivatives 4\.0 International License](https://creativecommons.org/licenses/by-nc-nd/4.0/)\.