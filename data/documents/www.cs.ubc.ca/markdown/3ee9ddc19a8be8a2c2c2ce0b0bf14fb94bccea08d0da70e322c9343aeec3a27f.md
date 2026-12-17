Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 11\.1\.3 EM for Soft Clustering

The **EM** algorithm can be used for soft clustering\. Intuitively, for clustering, EM is like the *k*\-means algorithm, but examples are probabilistically in classes, and probabilities define the distance metric\. We assume here that the features are discrete\.

As in the *k*\-means algorithm, the training examples and the number of classes, *k*, are given as input\.

When clustering, the role of the categorization is to be able to predict the values of the features\. To use EM for soft clustering, we can use a [**naive Bayesian classifier**](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_181.html#naive-bayes-class-defn), where the input features probabilistically depend on the class and are independent of each other given the class\. The class variable has *k* values, which can be just *\{1,\.\.\.,k\}*\.

---

- **Row 1**

  - **Cell 1 (colspan 1):**
  
    **Model**
  
  - **Cell 2 (colspan 1):**
  
    **Data**
  
  - **Cell 3 (colspan 1):**
  
    →
  
  - **Cell 4 (colspan 1):**
  
    **Probabilities**

- **Row 2**

  - **Cell 1 (colspan 1):**
  
    [figures/ch11/naivebn4\.png](https://www.cs.ubc.ca/%7Epoole/aibook/figures/ch11/naivebn4.png)
  
  - **Cell 2 (colspan 1):**
  
    *
    
    - **Row 1**
    
      - **Cell 1 (colspan 1):**
      
        X\[subscript: 1\]
      
      - **Cell 2 (colspan 1):**
      
        X\[subscript: 2\]
      
      - **Cell 3 (colspan 1):**
      
        X\[subscript: 3\]
      
      - **Cell 4 (colspan 1):**
      
        X\[subscript: 4\]
    
    - **Row 2**
    
      - **Cell 1 (colspan 1):**
      
        t
      
      - **Cell 2 (colspan 1):**
      
        f
      
      - **Cell 3 (colspan 1):**
      
        t
      
      - **Cell 4 (colspan 1):**
      
        t
    
    - **Row 3**
    
      - **Cell 1 (colspan 1):**
      
        f
      
      - **Cell 2 (colspan 1):**
      
        t
      
      - **Cell 3 (colspan 1):**
      
        t
      
      - **Cell 4 (colspan 1):**
      
        f
    
    - **Row 4**
    
      - **Cell 1 (colspan 1):**
      
        f
      
      - **Cell 2 (colspan 1):**
      
        f
      
      - **Cell 3 (colspan 1):**
      
        t
      
      - **Cell 4 (colspan 1):**
      
        t
    
    - **Row 5**
    
      - **Cell 1 (colspan 4):**
      
        ···
    
    *
  
  - **Cell 3 (colspan 1):**
  
    (empty)
  
  - **Cell 4 (colspan 1):**
  
    *
    
    |  |
    | --- |
    | P\(C\) |
    | P\(X\[subscript: 1\]\|C\) |
    | P\(X\[subscript: 2\]\|C\) |
    | P\(X\[subscript: 3\]\|C\) |
    | P\(X\[subscript: 4\]\|C\) |
    
    *

Figure 11\.2: EM algorithm: Bayesian classifier with hidden class

---

Given the naive Bayesian model and the data, the EM algorithm produces the probabilities needed for the classifier, as shown in [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#em-class-fig) [11\.2](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#em-class-fig)\. The class variable is *C* in this figure\. The probability distribution of the class and the probabilities of the features given the class are enough to classify any new example\.

To initialize the EM algorithm, augment the data with a class feature, *C*, and a count column\. Each original tuple gets mapped into *k* tuples, one for each class\. The counts for these tuples are assigned randomly so that they sum to 1\. For example, for four features and three classes, we could have the following:

|  |  |  |  |
| --- | --- | --- | --- |
| *X\[subscript: 1\]* | *X\[subscript: 2\]* | *X\[subscript: 3\]* | *X\[subscript: 4\]* |
| *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* |
| *t* | *f* | *t* | *t* |
| *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* |

*\-\-&gt;*

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| *X\[subscript: 1\]* | *X\[subscript: 2\]* | *X\[subscript: 3\]* | *X\[subscript: 4\]* | *C* | *Count* |
| *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* |
| *t* | *f* | *t* | *t* | *1* | 0\.4 |
| *t* | *f* | *t* | *t* | *2* | 0\.1 |
| *t* | *f* | *t* | *t* | *3* | 0\.5 |
| *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* | *\.\.\.* |

If the set of training examples contains multiple tuples with the same values on the input features, these can be grouped together in the augmented data\. If there are *m* tuples in the set of training examples with the same assignment of values to the input features, the sum of the counts in the augmented data with those feature values is equal to *m*\.

---

[figures/ch11/emfig3em\.png](https://www.cs.ubc.ca/%7Epoole/aibook/figures/ch11/emfig3em.png)

Figure 11\.3: EM algorithm for unsupervised learning

---

The EM algorithm, illustrated in [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul) [11\.3](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul), maintains both the probability tables and the augmented data\. In the *E* step, it updates the counts, and in the *M* step it updates the probabilities\.

---

1: **Procedure** EM\(*X,D,k*\)  
2:           **Inputs**  
3:                     *X* set of features *X\=\{X\[subscript: 1\],\.\.\.,X\[subscript: n\]\}*  
4:                     *D* data set on features *\{X\[subscript: 1\],\.\.\.,X\[subscript: n\]\}*  
5:                     *k* number of classes **Output**  
6:                     *P\(C\)*, *P\(X\[subscript: i\]\|C\)* for each *i∈\{1:n\}*, where *C\=\{1,\.\.\.,k\}*\. **Local**  
7:                     real array *A\[X\[subscript: 1\],\.\.\.,X\[subscript: n\],C\]*  
8:                     real array *P\[C\]*  
9:                     real arrays *M\[subscript: i\]\[X\[subscript: i\],C\]* for each *i∈\{1:n\}*  
10:                     real arrays *P\[subscript: i\]\[X\[subscript: i\],C\]* for each *i∈\{1:n\}*  
11:           *s←* number of tuples in *D*  
12:           Assign *P\[C\]*, *P\[subscript: i\]\[X\[subscript: i\],C\]* arbitrarily  
13:           **repeat**  
14:           // *E* Step  
15:                     **for each** assignment *⟨X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]⟩∈D* **do**  
16:                               let *m ←\|⟨X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]⟩∈D\|*  
17:                               **for each** *c ∈\{1:k\}* **do**  
18:                                         *A\[v\[subscript: 1\],\.\.\.,v\[subscript: n\],c\]←m×P\(C\=c\|X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]\)*  
19:                                 
20:                       
21:                     // *M* Step  
22:                     **for each** *i∈\{1:n\}* **do**  
23:                               *M\[subscript: i\]\[X\[subscript: i\],C\]\=∑\[subscript: X\[subscript: 1\],\.\.\.,X\[subscript: i\-1\],X\[subscript: i\+1\],\.\.\.,X\[subscript: n\]\] A\[X\[subscript: 1\],\.\.\.,X\[subscript: n\],C\]*  
24:                               *P\[subscript: i\]\[X\[subscript: i\],C\]\=\(M\[subscript: i\]\[X\[subscript: i\],C\]\)/\(∑\[subscript: C\] M\[subscript: i\]\[X\[subscript: i\],C\]\)*  
25:                       
26:                     *P\[C\]\=∑\[subscript: X\[subscript: 1\],\.\.\.,X\[subscript: n\]\] A\[X\[subscript: 1\],\.\.\.,X\[subscript: n\],C\]/s*  
27:           **until** termination

Figure 11\.4: EM for unsupervised learning

---

The algorithm is presented in [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#EM-alg-fig) [11\.4](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#EM-alg-fig)\. In this figure, *A\[X\[subscript: 1\],\.\.\.,X\[subscript: n\],C\]* contains the augmented data; *M\[subscript: i\]\[X\[subscript: i\],C\]* is the marginal probability, *P\(X\[subscript: i\],C\)*, derived from *A*; and *P\[subscript: i\]\[X\[subscript: i\],C\]* is the conditional probability *P\(X\[subscript: i\]\|C\)*\. It repeats two steps:

-   **E step**: Update the augmented data based on the probability distribution\. Suppose there are *m* copies of the tuple *⟨X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]⟩* in the original data\. In the augmented data, the count associated with class *c*, stored in *A\[v\[subscript: 1\],\.\.\.,v\[subscript: n\],c\]*, is updated to
    
    > *m ×P\(C\=c\|X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]\)\.*
    
    Note that this step involves probabilistic inference, as shown below\.
    
-   **M step**: Infer the maximum\-likelihood probabilities for the model from the augmented data\. This is the same problem as [learning probabilities from data](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_174.html)\.

The EM algorithm presented starts with made\-up probabilities\. It could have started with made\-up counts\. EM will converge to a local maximum of the likelihood of the data\. The algorithm can terminate when the changes are small enough\.

This algorithm returns a probabilistic model, which can be used to classify an existing or new example\. The way to classify a new example, and the way to evaluate [line](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#EM-alg-prob-comp-line) [18](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#EM-alg-prob-comp-line), is to use the following:

> *
> 
> - **Row 1**
> 
>   - **Cell 1 (colspan 1):**
>   
>     P\(C\=c\|X\[subscript: 1\]\=v\[subscript: 1\],\.\.\.,X\[subscript: n\]\=v\[subscript: n\]\)
> 
> - **Row 2**
> 
>   - **Cell 1 (colspan 1):**
>   
>     (empty)
>   
>   - **Cell 2 (colspan 1):**
>   
>     \=
>   
>   - **Cell 3 (colspan 1):**
>   
>     \(P\(C\=c\) ×∏\[subscript: i\=1\]\[n\] P\(X\[subscript: i\]\=v\[subscript: i\]\|C\=c\)\)/\(∑\[subscript: c'\]P\(C\=c'\) ×∏\[subscript: i\=1\]\[n\] P\(X\[subscript: i\]\=v\[subscript: i\]\|C\=c'\)\) \.
> 
> *

The probabilities in this equation are specified as part of the model learned\.

Notice the similarity with the *k*\-means algorithm\. The E step \(probabilistically\) assigns examples to classes, and the M step determines what the classes predict\.

**Example 11\.3:** Consider [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul) [11\.3](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul)\. Let *E'* be the augmented examples \(i\.e\., with *C* and the *count* columns\)\. Suppose there are *m* examples\. Thus, at all times the sum of the counts in *E'* is *m*\.

In the *M* step, *P\(C\=i\)* is set to the proportion of the counts with *C\=i*, which is

> *\(∑\[subscript: X\[subscript: 1\],\.\.\.,X\[subscript: n\]\] A\[X\[subscript: 1\],\.\.\.,X\[subscript: n\],C\=i\]\)/\(m\) ,*

which can be computed with one pass through the data\.

*M\[subscript: 1\]\[X\[subscript: 1\],C\]*, for example, becomes

> *∑\[subscript: X\[subscript: 2\],X\[subscript: 3\] ,X\[subscript: 4\]\] A\[X\[subscript: 1\],\.\.\.,X\[subscript: 4\],C\]\.*

It is possible to update all of the *M\[subscript: i\]\[X\[subscript: i\],C\]* arrays with one pass though the data\. See [Exercise](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_275.html#EM-imp-exercise) [11\.3](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_275.html#EM-imp-exercise)\. The conditional probabilities represented by the *P\[subscript: i\]* arrays can be computed from the *M\[subscript: i\]* arrays by normalizing\.

The *E* step updates the counts in the augmented data\. It will replace the 0\.4 in [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul) [11\.3](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html#emfigul) with

> *
> 
> - **Row 1**
> 
>   - **Cell 1 (colspan 1):**
>   
>     P\(C\=1\|x\[subscript: 1\] ∧¬x\[subscript: 2\] ∧x\[subscript: 3\] ∧x\[subscript: 4\]\)
> 
> - **Row 2**
> 
>   - **Cell 1 (colspan 1):**
>   
>     (empty)
>   
>   - **Cell 2 (colspan 1):**
>   
>     \=
>   
>   - **Cell 3 (colspan 1):**
>   
>     \(P\(x\[subscript: 1\]\|C\=1\) P\(¬x\[subscript: 2\]\|C\=1\)P\(x\[subscript: 3\]\|C\=1\)P\(x\[subscript: 4\]\|C\=1\)P\(C\=1\)\)/\(∑\[subscript: i\=1\]\[3\] P\(x\[subscript: 1\]\|C\=i\) P\(¬x\[subscript: 2\]\|C\=i\)P\(x\[subscript: 3\]\|C\=i\)P\(x\[subscript: 4\]\|C\=i\)P\(C\=i\)\) \.
> 
> *

Each of these probabilities is provided as part of the learned model\.

Note that, as long as *k&gt;1*, EM virtually always has multiple local maxima\. In particular, any permutation of the class labels of a local maximum will also be a local maximum\.