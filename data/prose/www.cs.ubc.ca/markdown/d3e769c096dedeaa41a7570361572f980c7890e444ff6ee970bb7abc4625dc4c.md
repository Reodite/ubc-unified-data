Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 5\.5\.1 Non\-monotonic Reasoning

The definite clause logic is **monotonic** in the sense that anything that could be concluded before a clause is added can still be concluded after it is added; adding knowledge does not reduce the set of propositions that can be derived\.

A logic is **non\-monotonic** if some conclusions can be invalidated by adding more knowledge\. The logic of definite clauses with negation as failure is non\-monotonic\. Non\-monotonic reasoning is useful for representing defaults\. A **default** is a rule that can be used unless it overridden by an exception\.

For example, to say that *b* is normally true if *c* is true, a knowledge base designer can write a rule of the form

b ←c ∧ ∼ ab\[subscript: a\]\.

where *ab\[subscript: a\]* is an atom that means abnormal with respect to some aspect *a*\. Given *c*, the agent can infer *b* unless it is told *ab\[subscript: a\]*\. Adding *ab\[subscript: a\]* to the knowledge base can prevent the conclusion of *b*\. Rules that imply *ab\[subscript: a\]* can be used to prevent the default under the conditions of the body of the rule\.

**Example 5\.27:** Suppose the purchasing agent is investigating purchasing holidays\. A resort may be adjacent to a beach or away from a beach\. This is not symmetric; if the resort was adjacent to a beach, the knowledge provider would specify this\. Thus, it is reasonable to have the clause

*away\_from\_beach ← ∼ on\_beach\.*

This clause enables an agent to infer that a resort is away from the beach if the agent is not told it is adjacent to a beach\.

A **cooperative system** tries to not mislead\. If we are told the resort is on the beach, we would expect that resort users would have access to the beach\. If they have access to a beach, we would expect them to be able to swim at the beach\. Thus, we would expect the following defaults:

*beach\_access ←on\_beach ∧ ∼ ab\[subscript: beach\_access\]\.*  
*swim\_at\_beach ←beach\_access ∧ ∼ ab\[subscript: swim\_at\_beach\]\.*

A cooperative system would tell us if a resort on the beach has no beach access or if there is no swimming\. We could also specify that, if there is an enclosed bay and a big city, then there is no swimming, by default:

*ab\[subscript: swim\_at\_beach\] ←enclosed\_bay ∧big\_city ∧ ∼ ab\[subscript: no\_swimming\_near\_city\]\.*

We could say that British Columbia is abnormal with respect to swimming near cities:

*ab\[subscript: no\_swimming\_near\_city\] ←in\_BC ∧ ∼ ab\[subscript: BC\_beaches\]\.*

Given only the preceding rules, an agent infers *away\_from\_beach*\. If it is then told *on\_beach*, it can no longer infer *away\_from\_beach*, but it can now infer *beach\_access* and *swim\_at\_beach*\. If it is also told *enclosed\_bay* and *big\_city*, it can no longer infer *swim\_at\_beach*\. However, if it is then told *in\_BC*, it can then infer *swim\_at\_beach*\.

By having defaults of what is normal, a user can interact with the system by telling it what is abnormal, which allows for economy in communication\. The user does not have to state the obvious\.

One way to think about non\-monotonic reasoning is in terms of **arguments**\. The rules can be used as components of arguments, in which the negated abnormality gives a way to undermine arguments\. Note that, in the language presented, only positive arguments exist that can be undermined\. In more general theories, there can be positive and negative arguments that attack each other\.