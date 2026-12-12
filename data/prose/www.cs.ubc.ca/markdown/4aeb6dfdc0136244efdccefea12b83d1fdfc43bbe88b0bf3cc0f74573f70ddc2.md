Third edition of [Artificial Intelligence: foundations of computational agents](http://artint.info/), Cambridge University Press, 2023 is now available \(including [the full text](https://artint.info/3e/html/ArtInt3e.html)\)\.

### 7\.4\.1 Neural Networks

Neural networks are a popular target representation for learning\. These networks are inspired by the neurons in the brain but do not actually simulate neurons\. Artificial neural networks typically contain many fewer than the approximately *10\[11\]* neurons that are in the human brain, and the artificial neurons, called **units**, are much simpler than their biological counterparts\.

Artificial neural networks are interesting to study for a number of reasons:

-   As part of neuroscience, to understand real neural systems, researchers are simulating the neural systems of simple animals such as worms, which promises to lead to an understanding about which aspects of neural systems are necessary to explain the behavior of these animals\.
-   Some researchers seek to automate not only the functionality of intelligence \(which is what the field of artificial intelligence is about\) but also the mechanism of the brain, suitably abstracted\. One hypothesis is that the only way to build the functionality of the brain is by using the mechanism of the brain\. This hypothesis can be tested by attempting to build intelligence using the mechanism of the brain, as well as without using the mechanism of the brain\. Experience with building other machines \- such as [flying machines](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_6.html), which use the same principles, but not the same mechanism, that birds use to fly \- would indicate that this hypothesis may not be true\. However, it is interesting to test the hypothesis\.
-   The brain inspires a new way to think about computation that contrasts with currently available computers\. Unlike current computers, which have a few processors and a large but essentially inert memory, the brain consists of a huge number of asynchronous distributed processes, all running concurrently with no master controller\. One should not think that the current computers are the only architecture available for computation\.
-   As far as learning is concerned, neural networks provide a different measure of simplicity as a learning bias than, for example, decision trees\. Multilayer neural networks, like decision trees, can represent any function of a set of discrete features\. However, the functions that correspond to simple neural networks do not necessarily correspond to simple decision trees\. Neural network learning imposes a different bias than decision tree learning\. Which is better, in practice, is an empirical question that can be tested on different domains\.

There are many different types of neural networks\. This book considers one kind of neural network, the **feed\-forward neural network**\. Feed\-forward networks can be seen as cascaded squashed linear functions\. The inputs feed into a layer of hidden units, which can feed into layers of more hidden units, which eventually feed into the output layer\. Each of the hidden units is a squashed linear function of its inputs\.

Neural networks of this type can have as inputs any real numbers, and they have a real number as output\. For regression, it is typical for the output units to be a linear function of their inputs\. For classification it is typical for the output to be a sigmoid function of its inputs \(because there is no point in predicting a value outside of \[0,1\]\)\. For the hidden layers, there is no point in having their output be a linear function of their inputs because a linear function of a linear function is a linear function; adding the extra layers gives no added functionality\. The output of each hidden unit is thus a squashed linear function of its inputs\.

Associated with a network are the parameters for all of the linear functions\. These parameters can be tuned simultaneously to minimize the prediction error on the training examples\.

---

[figures/ch07/neural\-net\-holiday\-aispace\.png](https://www.cs.ubc.ca/~poole/aibook/figures/ch07/neural-net-holiday-aispace.png)

Figure 7\.11: A neural network with one hidden layer\. The *w\[subscript: i\]* are weights\. The weight inside the nodes is the weight that does not depend on an input; it is the one multiplied by 1\. The meaning of this network is given in [Example](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#nnet-ex) [7\.15](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#nnet-ex)\.

---

**Example 7\.15:** [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#neural-net-fig) [7\.11](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#neural-net-fig) shows a neural network with one hidden layer for the classification data of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-fig) [7\.9](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-fig)\. As explained in [Example](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-eg) [7\.11](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-eg), this data set is not linearly separable\. In this example, five Boolean inputs correspond to whether there is culture, whether the person has to fly, whether the destination is hot, whether there is music, and whether there is nature, and a single output corresponds to whether the person likes the holiday\. In this network, there is one hidden layer, which contains two hidden units that have no a priori meaning\. The network represents the following equations:

> *
> 
> |  |  |  |
> | --- | --- | --- |
> | pval\(e,Likes\) | \= | f\(w\[subscript: 0\]\+w\[subscript: 1\]×val\(e,H1\)\+w\[subscript: 2\]×val\(e,H2\)\) |
> | val\(e,H1\) | \= | f\(w\[subscript: 3\]\+w\[subscript: 4\]×val\(e,Culture\)\+w\[subscript: 5\]×val\(e,Fly\) \+w\[subscript: 6\]×val\(e,Hot\)\+ w\[subscript: 7\]×val\(e,Music\)\+ w\[subscript: 8\]×val\(e,Nature\) |
> | val\(e,H2\) | \= | f\(w\[subscript: 9\]\+w\[subscript: 10\]×val\(e,Culture\)\+w\[subscript: 11\]×val\(e,Fly\) \+w\[subscript: 12\]×val\(e,Hot\)\+ w\[subscript: 13\]×val\(e,Music\) \+ w\[subscript: 14\]×val\(e,Nature\)\) , |
> 
> *

where *f\(x\)* is an activation function\. For this example, there are 15 real numbers to be learned \(*w\[subscript: 0\],\.\.\.,w\[subscript: 14\]*\)\. The hypothesis space is thus a 15\-dimensional real space\. Each point in this 15\-dimensional space corresponds to a function that predicts a value for *Likes* for every example with *Culture*, *Fly*, *Hot*, *Music*, and *Nature* given\.

Given particular values for the parameters, and given values for the inputs, a neural network predicts a value for each target feature\. The aim of neural network learning is, given a set of examples, to find parameter settings that minimize the error\. If there are *m* parameters, finding the parameter settings with minimum error involves searching through an *m*\-dimensional Euclidean space\.

**Back\-propagation learning** is [gradient descent search](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_96.html#gradient-descent) through the parameter space to minimize the sum\-of\-squares error\.

---

1: **Procedure** BackPropagationLearner\(*X,Y,E,n\[subscript: h\],η*\)  
2:           **Inputs**  
3:                     *X*: set of input features, *X\=\{X\[subscript: 1\],\.\.\.,X\[subscript: n\]\}*  
4:                     *Y*: set of target features, *Y\=\{Y\[subscript: 1\],\.\.\.,Y\[subscript: k\]\}*  
5:                     *E*: set of examples from which to learn  
6:                     *n\[subscript: h\]*: number of hidden units  
7:                     *η*: learning rate  
8:           **Output**  
9:                     hidden unit weights *hw\[0:n,1:n\[subscript: h\]\]*  
10:                     output unit weights *ow\[0:n\[subscript: h\],1:k\]*  
11:           **Local**  
12:                     *hw\[0:n,1:n\[subscript: h\]\]* weights for hidden units  
13:                     *ow\[0:n\[subscript: h\],1:k\]* weights for output units  
14:                     *hid\[0:n\[subscript: h\]\]* values for hidden units  
15:                     *hErr\[1:n\[subscript: h\]\]* errors for hidden units  
16:                     *out\[1:k\]* predicted values for output units  
17:                     *oErr\[1:k\]* errors for output units  
18:           initialize *hw* and *ow* randomly  
19:           *hid\[0\]←1*  
20:           **repeat**  
21:                     **for each** example *e* in *E* **do**  
22:                               **for each** *h ∈\{1,\.\.\.,n\[subscript: h\]\}* **do**  
23:                                         *hid\[h\] ← f\(∑\[subscript: i\=0\]\[n\] hw\[i,h\] ×val\(e,X\[subscript: i\]\)\)*  
24:                               **for each** *o ∈\{1,\.\.\.,k\}* **do**  
25:                                         *out\[o\] ← f\(∑\[subscript: h\=0\]\[n\] hw\[i,h\] ×hid\[h\]\)*  
26:                                         *oErr\[o\] ←out\[o\]×\(1\-out\[o\]\)×\(val\(e,Y\[subscript: o\]\)\-out\[o\]\)*  
27:                               **for each** *h ∈\{0,\.\.\.,n\[subscript: h\]\}* **do**  
28:                                         *hErr\[h\] ←hid\[h\]×\(1\-hid\[h\]\)×∑\[subscript: o\=0\]\[k\] ow\[h,o\] ×oErr\[o\]*  
29:                                         **for each** *i ∈\{0,\.\.\.,n\}* **do**  
30:                                                   *hw\[i,h\]←hw\[i,h\] \+ η×hErr\[h\]×val\(e,X\[subscript: i\]\)*  
31:                                         **for each** *o ∈\{1,\.\.\.,k\}* **do**  
32:                                                   *ow\[h,o\]←ow\[h,o\] \+ η×oErr\[o\]×hid\[h\]*  
33:           **until** termination  
34:           **return** *w\[subscript: 0\],\.\.\.,w\[subscript: n\]*

Figure 7\.12: Back\-propagation for learning a neural network with a single hidden layer

---

[Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#back-prop-learner-fig) [7\.12](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#back-prop-learner-fig) gives the incremental gradient descent version of back\-propagation for networks with one layer of hidden units\. This approach assumes *n* input features, *k* output features, and *n\[subscript: h\]* hidden units\. Both *hw* and *ow* are two\-dimensional arrays of weights\. Note that *0:n\[subscript: k\]* means the index ranges from *0* to *n\[subscript: k\]* \(inclusive\) and *1:n\[subscript: k\]* means the index ranges from *1* to *n\[subscript: k\]* \(inclusive\)\. This algorithm assumes that *val\(e,X\[subscript: 0\]\)\=1* for all *e*\.

The back\-propagation algorithm is similar to the linear learner of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_179.html#linear-learner) [7\.6](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_179.html#linear-learner), but it takes into account multiple layers and the activation function\. Intuitively, for each example it involves simulating the network on that example, determining first the value of the hidden units \([line](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-hid-line) [25](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-hid-line)\) then the value of the output units \([line](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-out-line) [28](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-out-line)\)\. It then passes the error back through the network, computing the error on the output nodes \([line](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-outerror-line) [29](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-outerror-line)\) and the error on the hidden nodes \([line](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-hiderror-line) [32](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#backp-hiderror-line)\)\. It then updates all of the weights based on the derivative of the error\.

[Gradient descent search](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_96.html#gradient-descent) involves repeated evaluation of the function to be minimized \- in this case the error \- and its derivative\. An evaluation of the error involves iterating through all of the examples\. Back\-propagation learning thus involves repeatedly evaluating the network on all examples\. Fortunately, with the logistic function the derivative is easy to determine given the value of the output for each unit\.

**Example 7\.16:** The network of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#neural-net-fig) [7\.11](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_183.html#neural-net-fig), with one hidden layer containing two units, trained on the data of [Figure](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-fig) [7\.9](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_180.html#holiday-data-fig), can perfectly fit this data\. One run of back\-propagation with the learning rate *η\=0\.05*, and taking 10,000 steps, gave weights that accurately predicted the training data:

> *
> 
> |  |  |
> | --- | --- |
> | H1\=f\( | \-2\.0×Culture \-4\.43×Fly\+ 2\.5×Hot |
> |  | \+2\.4×Music\-6\.1×Nature\+1\.63\) |
> | H2\=f\( | \-0\.7×Culture \+3\.0×Fly\+ 5\.8×Hot |
> |  | \+2\.0×Music\-1\.7×Nature\-5\.0\) |
> | Likes\=f\( | \-8\.5×H1 \-8\.8×H2 \+ 4\.36\) \. |
> 
> *

The use of neural networks may seem to challenge the [**physical symbol system hypothesis**](https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_10.html#physical-symbol-system-hypothesis), which relies on symbols having meaning\. Part of the appeal of neural networks is that, although meaning is attached to the input and output units, the designer does not associate a meaning with the hidden units\. What the hidden units actually represent is something that is learned\. After a neural network has been trained, it is often possible to look inside the network to determine what a particular hidden unit actually represents\. Sometimes it is easy to express concisely in language what it represents, but often it is not\. However, arguably, the computer has an internal meaning; it can explain its internal meaning by showing how examples map into the values of the hidden unit\.