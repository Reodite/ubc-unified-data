\.\.\.

[The Go Programming Language](http://127.0.0.1:8080/)

[Go](http://127.0.0.1:8080/)

[▽](https://www.cs.ubc.ca/~bestchai/teaching/cs416_2015w2/go1.4.3-docs/pkg/crypto/hmac/index.html#)

# Package hmac

`import "crypto/hmac"`

[Overview](https://www.cs.ubc.ca/~bestchai/teaching/cs416_2015w2/go1.4.3-docs/pkg/crypto/hmac/index.html#pkg-overview)

[Index](https://www.cs.ubc.ca/~bestchai/teaching/cs416_2015w2/go1.4.3-docs/pkg/crypto/hmac/index.html#pkg-index)

## Overview ▹

## Overview ▾

Package hmac implements the Keyed\-Hash Message Authentication Code \(HMAC\) as defined in U\.S\. Federal Information Processing Standards Publication 198\. An HMAC is a cryptographic hash that uses a key to sign a message\. The receiver verifies the hash by recomputing it using the same key\.

Receivers should be careful to use Equal to compare MACs in order to avoid timing side\-channels:

```
// CheckMAC returns true if messageMAC is a valid HMAC tag for message.
func CheckMAC(message, messageMAC, key []byte) bool {
	mac := hmac.New(sha256.New, key)
	mac.Write(message)
	expectedMAC := mac.Sum(nil)
	return hmac.Equal(messageMAC, expectedMAC)
}
```

## Index ▹

## Index ▾

[func Equal\(mac1, mac2 \[\]byte\) bool](https://www.cs.ubc.ca/~bestchai/teaching/cs416_2015w2/go1.4.3-docs/pkg/crypto/hmac/index.html#Equal)

[func New\(h func\(\) hash\.Hash, key \[\]byte\) hash\.Hash](https://www.cs.ubc.ca/~bestchai/teaching/cs416_2015w2/go1.4.3-docs/pkg/crypto/hmac/index.html#New)

#### Package files

[hmac\.go](http://127.0.0.1:8080/src/crypto/hmac/hmac.go)

## Internal call graph ▹

## Internal call graph ▾

In the call graph viewer below, each node is a function belonging to this package and its children are the functions it calls—perhaps dynamically\.

The root nodes are the entry points of the package: functions that may be called from outside the package\. There may be non\-exported or anonymous functions among them if they are called dynamically from another package\.

Click a node to visit that function's source code\. From there you can visit its callers by clicking its declaring `func` token\.

Functions may be omitted if they were determined to be unreachable in the particular programs or tests that were analyzed\.

## func [Equal](http://127.0.0.1:8080/src/crypto/hmac/hmac.go?s=2437:2471#L87)

```
func Equal(mac1, mac2 []byte) bool
```

Equal compares two MACs for equality without leaking timing information\.

## func [New](http://127.0.0.1:8080/src/crypto/hmac/hmac.go?s=1958:2008#L68)

```
func New(h func() hash.Hash, key []byte) hash.Hash
```

New returns a new HMAC hash using the given hash\.Hash type and key\.

Build version go1\.5\.2\.  
Except as [noted](https://developers.google.com/site-policies#restrictions), the content of this page is licensed under the Creative Commons Attribution 3\.0 License, and code is licensed under a [BSD license](http://127.0.0.1:8080/LICENSE)\.  
[Terms of Service](http://127.0.0.1:8080/doc/tos.html) \| [Privacy Policy](http://www.google.com/intl/en/policies/privacy/)