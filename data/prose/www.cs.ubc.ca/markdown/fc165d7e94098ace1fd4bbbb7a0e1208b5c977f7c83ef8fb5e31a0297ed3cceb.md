Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 11\.2\.2 Unobserved Variables

The next simplest case is one in which the model is given, but not all variables are observed\. A **hidden variable** or a **latent variable** is a variable in the belief network models whose value is not observed\. That is, there is no column in the data corresponding to that variable\.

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
  
    [figures/ch11/starbn\.png](https://www.cs.ubc.ca/%7Epoole/aibook/figures/ch11/starbn.png)
  
  - **Cell 2 (colspan 1):**
  
    *
    
    - **Row 1**
    
      - **Cell 1 (colspan 1):**
      
        A
      
      - **Cell 2 (colspan 1):**
      
        B
      
      - **Cell 3 (colspan 1):**
      
        C
      
      - **Cell 4 (colspan 1):**
      
        D
    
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
      
        t
    
    - **Row 4**
    
      - **Cell 1 (colspan 1):**
      
        t
      
      - **Cell 2 (colspan 1):**
      
        t
      
      - **Cell 3 (colspan 1):**
      
        f
      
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
    | P\(A\) |
    | P\(B\) |
    | P\(E\|A,B\) |
    | P\(C\|E\) |
    | P\(D\|E\) |
    
    *

Figure 11\.6: Deriving probabilities with missing data

---

**Example 11\.5:** [Figure](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_258.html#em-missing-data-fig) [11\.6](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_258.html#em-missing-data-fig) shows a typical case\. Assume that all of the variables are binary\. The model contains a variable *E* that is not in the database\. The data set does not contain the variable *E*, but the model does\. We want to learn the parameters of the model that includes the hidden variable *E*\. There are 10 parameters to learn\.

Note that, if *E* were missing from the model, the algorithm would have to learn *P\(A\)*, *P\(B\)*, *P\(C\|AB\)*, *P\(D\|ABC\)*, which has 14 parameters\. The reason to introduce hidden variables is to make the model simpler and, therefore, less prone to overfitting\.

The **EM** algorithm for learning belief networks with hidden variables is essentially the same as the [EM algorithm for clustering](https://www.cs.ubc.ca/%7Epoole/aibook/html1e/ArtInt_255.html)\. The E step can involve more complex probabilistic inference as, for each example, it infers the probability of the hidden variable\(s\) given the observed variables for that example\. The M step of inferring the probabilities of the model from the augmented data is the same as the fully observable case discussed in the previous section, but, in the augmented data, the counts are not necessarily integers\.

---

[figures/ch11/emfig\.gif](https://www.cs.ubc.ca/%7Epoole/aibook/figures/ch11/emfig.gif)

Figure 11\.7: EM algorithm for belief networks with hidden variables

---