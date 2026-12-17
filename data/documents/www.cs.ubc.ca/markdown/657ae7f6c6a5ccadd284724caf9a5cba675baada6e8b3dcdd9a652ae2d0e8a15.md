David L\. Poole &amp; Alan K\. Mackworth

# [Artificial  
Intelligence 3E](https://artint.info/)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch4\.S4\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S4.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch4\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.html)[Up](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch4\.S6\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S6.html)[Next](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-right.gif)

-   [Home](https://artint.info/)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.html)

# 4\.5 Variable Elimination

Arc consistency simplifies the network by removing values from the domains of variables\. A complementary method is variable elimination \(VE\), which simplifies the network by removing variables\.

The idea of VE is to remove the variables one by one\. When removing a variable X, VE constructs a new constraint on some of the remaining variables reflecting the effects of X on the other variables\. This new constraint replaces all of the constraints that involve X, forming a reduced network that does not involve X\. VE provides a way to construct a solution to the CSP that contains X from a solution to the reduced CSP\.

The following algorithm is described using the relational algebra operations of [join and project](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.A1.S4.html "A.4 Relations and the Relational Algebra ‣ Appendix A Mathematical Preliminaries and Notation ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\.

When eliminating X, the influence of X on the remaining variables is through the constraint relations that involve X\. First, the algorithm collects all of the constraints that involve X\. Let the join of all of these relations be the relation rX⁢\(X,Y¯\), where Y¯ is the set of other variables in the scope of rX\. Thus Y¯ is the set of all variables that are neighbors of X in the constraint graph\. The algorithm then projects rX onto Y¯; this relation replaces all of the relations that involve X\. The algorithm thus creates a reduced CSP that involves one less variable, which it solves recursively\. Once it has a solution for the reduced CSP, it extends that solution to a solution for the original CSP by joining the solution with rX\.

When only one variable is left, it returns the domain elements that are consistent with the constraints on this variable\.

###### Example 4\.22\.

Consider a CSP that contains the variables A, B, and C, each with domain \{1,2,3,4\}\. Suppose the constraints that involve B are A&lt;B and B&lt;C\. There may be many other variables, but if B does not have any constraints in common with these variables, eliminating B will not impose any new constraints on these other variables\. To remove B, first join on the relations that involve B:

| A | B |
| --- | --- |
| 1 | 2 |
| 1 | 3 |
| 1 | 4 |
| 2 | 3 |
| 2 | 4 |
| 3 | 4 |

⋈  B C 1 2 1 3 1 4 2 3 2 4 3 4  \=  A B C 1 2 3 1 2 4 1 3 4 2 3 4

To get the relation on A and C induced by B, project this join onto A and C, which gives

| A | C |
| --- | --- |
| 1 | 3 |
| 1 | 4 |
| 2 | 4 |

This relation on A and C contains all of the information about the constraints on B that affect the solutions of the rest of the network\.

The original constraints on B are replaced with the new constraint on A and C\. *VE* then solves the rest of the network, which is now simpler because it does not involve the variable B\. To generate one or all solutions, the algorithm remembers the joined relation on A,B,C to construct a solution that involves B from a solution to the reduced network\.

[Figure 4\.7](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S5.html#Ch4.F7 "Figure 4.7 ‣ 4.5 Variable Elimination ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") gives a recursive algorithm for variable elimination, V⁢E⁢\_⁢C⁢S⁢P, to find all solutions for a CSP\.

1: procedure VE\_CSP\(V⁢s,C⁢s\)

2:   Inputs

3:    V⁢s: a set of variables

4:    C⁢s: a set of constraints on V⁢s   

5:   Output

6:    a relation containing all of the consistent variable assignments

7:   if V⁢s contains just one element then

8:    return the join of all relations in C⁢s

9:   else

10:    select variable X to eliminate

11:    C⁢X:\=⁢\{C∈C⁢s:C⁢ involves ⁢X\}

12:    R :\= join of all of the constraints in C⁢X

13:    N⁢R :\= R projected onto the variables other than X

14:    S:\=⁢V⁢E⁢\_⁢C⁢S⁢P⁢\(V⁢s∖\{X\},\(C⁢s∖C⁢X\)∪\{N⁢R\}\)

15:    return R⋈S   

Figure 4\.7: Variable elimination for finding all solutions to a CSP

The base case of the recursion occurs when only one variable is left\. The constraints are on one variable, giving the set of allowable values for that variable\. The values for that variable are the intersection of the sets for each constraint\.

In the non\-base case, a variable X is selected for elimination \([line 10](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S5.html#algx9.l10 "In Figure 4.7 ‣ 4.5 Variable Elimination ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\)\. To eliminate variable X, the algorithm propagates the effect of X onto those variables that X is directly related to\. This is achieved by joining all of the relations in which X is involved \([line 12](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S5.html#algx9.l12 "In Figure 4.7 ‣ 4.5 Variable Elimination ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\) and then projecting X out of the resulting relation \([line 13](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S5.html#algx9.l13 "In Figure 4.7 ‣ 4.5 Variable Elimination ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\)\. Thus, a simplified problem \(with one less variable\) has been created that can be solved recursively\. To get the possible values for X, the algorithm joins the solution of the simplified problem with the relation R that defines the effect of X\. If any value of R in this algorithm contains no tuples, there are no solutions\.

###### Example 4\.23\.

Consider the constraints of [Example 4\.9](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S1.html#Ch4.Thmciexamplered9 "Example 4.9. ‣ 4.1.3 Constraint Satisfaction Problems ‣ 4.1 Variables and Constraints ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), shown in [Figure 4\.5](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S3.html#Ch4.F5 "Figure 4.5 ‣ Example 4.19. ‣ 4.3 Consistency Algorithms ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. If the variables are selected in the elimination order A, C, D, E, the algorithm has the following sequence of constraints being joined \(C⁢X in the algorithm\) and new constraint created \(N⁢R in the algorithm\) where, for example, c1⁢\(B,D,E\) is a new constraint on variables \{B,D,E\}:

| Variable Eliminated | Constraints Joined | New Constraint |
| --- | --- | --- |
| A | A≠B, A\=D, E&lt;A | c1⁢\(B,D,E\) |
| C | B≠C, C&lt;D, E&lt;C | c2⁢\(B,D,E\) |
| D | E&lt;D, B≠D, c1⁢\(B,D,E\), c2⁢\(B,D,E\) | c3⁢\(B,E\) |
| E | E&lt;B, c3⁢\(B,E\) | c4⁢\(B\) |

The legal assignment\(s\) for B is given in c4⁢\(B\)\.

The elimination order B, C, A, E has the following constraints joined and new constraints:

| Variable Eliminated | Constraints Joined | New Constraint |
| --- | --- | --- |
| B | A≠B, B≠D, B≠C, E&lt;B | c5⁢\(A,C,D,E\) |
| C | C&lt;D, E&lt;C , c5⁢\(A,C,D,E\) | c6⁢\(A,D,E\) |
| A | A\=D, E&lt;A, c6⁢\(B,D,E\) | c7⁢\(D,E\) |
| E | E&lt;D, c7⁢\(D,E\) | c8⁢\(D\) |

These elimination orderings result in the same set of answers\.

If you only wanted to find one solution, instead of returning R⋈S, the algorithm can return one element of the join\. No matter which element it returns, that element is guaranteed to be part of a solution\.

The order in which the variables are selected at [line 10](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S5.html#algx9.l10 "In Figure 4.7 ‣ 4.5 Variable Elimination ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") is called the elimination ordering\. The elimination ordering does not affect the correctness of the algorithm, but it may affect efficiency\.

The intermediate structure – which variables the intermediate constraints are over – depends only on the graph structure of the constraint network and the elimination order\. The maximum number of variables in the scope of an intermediate factor for a variable ordering is the treewidth of the graph for that variable ordering\. The treewidth of a graph is the minimum treewidth for all orderings\. The time complexity of variable elimination for finding one solution or counting the number of solutions is exponential in the treewidth and linear in the number of variables\. The space is exponential in the treewidth\. This can be compared to depth\-first search \[see [Section 4\.2](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S2.html "4.2 Solving CSPs by Searching ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\], where the time is exponential in the number of variables, but the space is linear in the number of variables\. The time complexity of the task for enumerating the solutions can be greater than this if there are many solutions\.

Finding an elimination ordering that results in the smallest treewidth is NP\-hard\. However, some good heuristics exist\. The two most common are:

-   •
    
    Min\-factor\. At each stage, select the variable that results in the smallest factors being created at that stage\.
    
-   •
    
    Minimum deficiency or minimum fill\. At each stage, select a variable that has the fewest pair variables in the new constraint that were not together in a constraint before the variable was eliminated\. The deficiency of a variable X is the number of pairs of variables that are in a constraint with X that are not in another constraint with each other\. The intuition is that it is okay to remove a variable that results in a large relation as long as it does not make the network more complicated\.
    

The minimum deficiency has usually been found empirically to give a smaller treewidth than min\-factor, but it is more difficult to compute\.

*VE* can also be combined with [*GAC*](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S3.html "4.3 Consistency Algorithms ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"); whenever *VE* removes a variable, arc consistency can be used to further simplify the problem\. This approach can result in smaller intermediate tables\. For example, following eliminating one of the variables in [Example 4\.20](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch4.S3.html#Ch4.Thmciexamplered20 "Example 4.20. ‣ 4.3 Consistency Algorithms ‣ Chapter 4 Reasoning with Constraints ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), arc consistency will result in empty domains \(even if there were many other variables and constraints\)\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](https://artint.info/)  
Copyright © 2023, [David L\. Poole](https://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](https://cs.ubc.ca/~mack/)\. [https://creativecommons\.org/licenses/by\-nc\-nd/4\.0/](https://creativecommons.org/licenses/by-nc-nd/4.0/)[Creative Commons License](https://i.creativecommons.org/l/by-nc-nd/4.0/80x15.png)  
This work is licensed under a [Creative Commons Attribution\-NonCommercial\-NoDerivatives 4\.0 International License](https://creativecommons.org/licenses/by-nc-nd/4.0/)\.