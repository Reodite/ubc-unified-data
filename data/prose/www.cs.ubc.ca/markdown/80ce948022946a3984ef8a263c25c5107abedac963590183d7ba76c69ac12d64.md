[https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\_1\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_1.html)[Prev](http://www.cs.ubc.ca/spider/poole/icon/previous.xbm) [https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs.html)[Up](http://www.cs.ubc.ca/spider/poole/icon/up.xbm) [https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\_7\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_7.html)[Next](http://www.cs.ubc.ca/spider/poole/icon/next.xbm)  
**Go backward to** [1 Decision\-tree Learning](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_1.html)  
**Go up to** [Top](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs.html)  
**Go forward to** [3 Neural Network](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_7.html)  

---

# 2 Decision Tree Evaluation

Write a program that evaluates binary decision trees\. A binary decision tree is either a value or of the form *if\(Att\=Val,T\[subscript: 1\],T\[subscript: 2\]\)*, where *T\[subscript: 1\]* and *T\[subscript: 2\]* are decision trees\.

You should assume that all of the data on examples is given using the relation:

> *prop\(Obj,Att,Val\)*

You need to write a relation:

> *dteval\(Obj,DT,Cl\)*

that is true if object *Obj* is classified by decision tree *DT* as having value *Cl*\.

For example, suppose example *e\[subscript: 1\]* defined by

> ```
> prop(e_1,a,true).
> prop(e_1,b,true).
> prop(e_1,c,false).
> ```

The query

> ```
> ? dteval(e_1,if(b=true,if(a=true,true,false),if(c=true,false,true)),Val).
> ```

has as its answer *Val\=true*\.

Axiomatize *dteval*\. You can assume the predicate *value\(V\)* that is true if *V* is a legal value, as well as the predicates *prop* \(as above\) and *\\\=* \(where *W \\\=V* means *W* and *V* are different values\)\.

-   [Solution to decision tree evaluation](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_6.html)

---

[Computational Intelligence](http://www.cs.ubc.ca/spider/poole/ci.html) online material, ©David Poole, Alan Mackworth and Randy Goebel, 1998

  
[https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\_1\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_1.html)[Prev](http://www.cs.ubc.ca/spider/poole/icon/previous.xbm) [https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs.html)[Up](http://www.cs.ubc.ca/spider/poole/icon/up.xbm) [https://www\.cs\.ubc\.ca/%7Epoole/ci/problems/ch11/probs\_7\.html](https://www.cs.ubc.ca/%7Epoole/ci/problems/ch11/probs_7.html)[Next](http://www.cs.ubc.ca/spider/poole/icon/next.xbm)