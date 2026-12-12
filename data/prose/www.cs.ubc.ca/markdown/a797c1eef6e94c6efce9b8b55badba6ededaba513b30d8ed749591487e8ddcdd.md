David L\. Poole &amp; Alan K\. Mackworth

# [Artificial  
Intelligence 3E](https://artint.info/)

foundations of computational agents

[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch11\.S4\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S4.html)[Previous](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-left.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch11\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.html)[Up](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-up.gif)[https://www\.cs\.ubc\.ca/\~poole/aibook/3e/html/ArtInt3e\.Ch11\.S6\.html](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S6.html)[Next](https://www.cs.ubc.ca/~poole/aibook/3e/html/images/arrow-right.gif)

-   [Home](https://artint.info/)
-   [Index](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.idx.html)
-   [Contents](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.html)

# 11\.5 Counterfactual Reasoning

The preceding analysis was for intervening before observing\. The other case is observing then intervening\. When the intervention is different from what actually happened, this is counterfactual reasoning, which is asking “what if something else were true?” Here we use a more general notion of counterfactual, where you can ask “what if x were true?” without knowing whether x were true\.

Pearl \[[2009](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.bib.html#bib456)\] created the following example\.

###### Example 11\.12\.

Consider a case of a firing squad, where a captain can give an order to a number of shooters who can each shoot to kill\. One reason for using a firing squad is that each shooter can think “I wasn’t responsible for killing the prisoner, because the prisoner would be dead even if I didn’t shoot\.”

Suppose the captain has some probability of giving the order\. The shooters each probabilistically obey the order to shoot or the order to not shoot\. Assume they deviate from orders with low probabilities\. The prisoner is dead if any of the shooters shoot\.

One counterfactual is “if the second shooter shot, what would have happened if the second shooter had not shot?” The fact that the second shooter shot means that the order probably was given, and so the first shooter probably also shot, so the prisoner would probably be dead\. The following analysis shows how to construct the probability distribution for the variables in the resulting situation\.

Another counterfactual query is “if the prisoner died, what would have happened if the second shooter had not shot?” In a narrow reading, this might not be a counterfactual, as the second shooter might not have actually shot\. However, this case is also covered below\.

Counterfactual reasoning is useful when you need to assign blame\. For example, in a self\-driving car that has an accident, it might be useful to ask what would have happened if it had turned left instead of braking or if it had used its horn, when it sensed something on the road\. If there is nothing it could have done, perhaps the accident was not its fault\. Assigning blame is used in the law to provide penalties for those who make bad choices \(e\.g\., would a death have occurred if they did not do some action\), in the hope that they and others will make better decisions in the future\.

Suppose you have a [causal network](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S1.html "11.1 Probabilistic Causal Models ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. To model observing O, and asking “what if a” consists of three steps:

1.  1\.
    
    Determining what must be true for O to be observed\. This is an instance of [abduction](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch5.S8.html "5.8 Abduction ‣ Chapter 5 Propositions and Inference ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\.
    
2.  2\.
    
    Intervening to make a true\.
    
3.  3\.
    
    Querying the resulting model, using the posterior probabilities from the first step\.
    

This can be implemented by constructing an appropriate belief network, from which queries from the counterfactual situation can be made\. The construction of the belief network for the counterfactual “what if a”, where a is one of the values for variable A, is as follows:

-   •
    
    Represent the problem using a causal network, where conditional probabilities are in terms of a [deterministic system with stochastic inputs](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch9.S3.html#SS3.SSSx3 "Deterministic System with Noisy Inputs ‣ 9.3.3 Representing Conditional Probabilities and Factors ‣ 9.3 Belief Networks ‣ Chapter 9 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition"), such as a [probabilistic logic program](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch9.S3.html#SS3.SSSx3 "Deterministic System with Noisy Inputs ‣ 9.3.3 Representing Conditional Probabilities and Factors ‣ 9.3 Belief Networks ‣ Chapter 9 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") or a [probabilistic program](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch9.S3.html#SS3.SSSx3 "Deterministic System with Noisy Inputs ‣ 9.3.3 Representing Conditional Probabilities and Factors ‣ 9.3 Belief Networks ‣ Chapter 9 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\.
    
-   •
    
    Create a node A′ with the same domain as A but with no parents \(A′ is called a primed variable below\)\.
    
-   •
    
    For each descendant D of A in the original model, create a node D′ sharing the same parents and conditional probability as D, apart from any descendant of A, for which the primed version is used\.
    
-   •
    
    Condition on A′\=a and condition on the observations of the initial situation using unprimed variables\.
    

The primed variables are the variables for the counterfactual scenario\. The non\-primed variables are for the original scenario\. Variables that are not a descendant of A have no primed version and are the same in the original and the counterfactual scenario\. This includes all probabilistic variables, because of the representation for conditional probabilities\.

Any of the original variables can be conditioned on to give the initial situation, and any primed variables can be queried to answer queries about the counterfactual situation\. Any [belief network inference algorithm](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch9.S4.html "9.4 Probabilistic Inference ‣ Chapter 9 Reasoning with Uncertainty ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") can be used to compute the posterior probabilities\.

[Refer to caption](https://www.cs.ubc.ca/~poole/aibook/3e/html/x120.png)

Figure 11\.11: Causal network for firing squad example: \(a\) original; \(b\) what if shooter 2 shot \(or didn’t shoot\); \(c\) what if the order was given \(or not given\)

###### Example 11\.13\.

[Figure 11\.11\(a\)](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition") shows a model of a firing squad as in [Example 11\.12](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.Thmciexamplered12 "Example 11.12. ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\. The captain can give an order to two shooters who can shoot to kill; when one of them shoots, the prisoner dies\. O⁢r⁢d⁢e⁢r is true when the order is given to shoot\. S⁢1 is true when shooter 1 shoots to kill\. S⁢1⁢\_⁢o is true when shooter 1 would follow the order to shoot and S⁢1⁢\_⁢n is true when shooter 1 would shoot when the order is not to shoot\. Thus, shooter 1 shoots when the order is given and S⁢1⁢\_⁢o is true or when the order is not given and S⁢1⁢\_⁢n is true:

|  |  |  |
| --- | --- | --- |
|  | s⁢1↔o⁢r⁢d⁢e⁢r∧s⁢1⁢\_⁢o∨¬o⁢r⁢d⁢e⁢r∧s⁢1⁢\_⁢n |  |

where o⁢r⁢d⁢e⁢r means O⁢r⁢d⁢e⁢r\=t⁢r⁢u⁢e, and similarly for other variables\. The model for the second shooter is similar\.

[Figure 11\.11](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\(b\) shows the network used when considering the alternative “what if shooter 2 did shoot?” or “what if shooter 2 did not shoot?” In this case there is a new variable S⁢2′ that is true when shooter 2 shot in the alternative scenario\. Everything in the alternative scenario is the same as in the initial scenario, except that the consequences of shooter 2 shooting might be different\. In this case, the variable D⁢e⁢a⁢d′ represents the proposition that the prisoner is dead in the second scenario\.

The counterfactual “the second shooter shot; what is the probability that the prisoner would be dead if the second shooter did not shoot?” can be computed by querying

|  |  |  |
| --- | --- | --- |
|  | P⁢\(d⁢e⁢a⁢d′∣s⁢2∧¬s⁢2′\) |  |

in the network of [Figure 11\.11](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\(b\)\.

The counterfactual “the prisoner is dead; what is the probability that the prisoner would be dead if the second shooter did not shoot?” can be computed by querying

|  |  |  |
| --- | --- | --- |
|  | P⁢\(d⁢e⁢a⁢d′∣d⁢e⁢a⁢d∧¬s⁢2′\) |  |

in the network of [Figure 11\.11](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\(b\)\.

[Figure 11\.11](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\(c\) shows the counterfactual network for “what if the order was not given”\. The counterfactual “shooter 1 didn’t shoot and the prisoner was dead; what is the probability the prisoner is dead if the order was not given?” can be answered with the query

|  |  |  |
| --- | --- | --- |
|  | P⁢\(d⁢e⁢a⁢d′∣¬s⁢1∧d⁢e⁢a⁢d∧¬o⁢r⁢d⁢e⁢r′\) |  |

in the network of [Figure 11\.11](https://www.cs.ubc.ca/~poole/aibook/3e/html/ArtInt3e.Ch11.S5.html#Ch11.F11 "Figure 11.11 ‣ 11.5 Counterfactual Reasoning ‣ Chapter 11 Causality ‣ Artificial Intelligence: Foundations of Computational Agents, 3rd Edition")\(c\)\.

[Artificial Intelligence: Foundations of Computational Agents, Poole &amp; Mackworth](https://artint.info/)  
Copyright © 2023, [David L\. Poole](https://cs.ubc.ca/~poole/) and [Alan K\. Mackworth](https://cs.ubc.ca/~mack/)\. [https://creativecommons\.org/licenses/by\-nc\-nd/4\.0/](https://creativecommons.org/licenses/by-nc-nd/4.0/)[Creative Commons License](https://i.creativecommons.org/l/by-nc-nd/4.0/80x15.png)  
This work is licensed under a [Creative Commons Attribution\-NonCommercial\-NoDerivatives 4\.0 International License](https://creativecommons.org/licenses/by-nc-nd/4.0/)\.