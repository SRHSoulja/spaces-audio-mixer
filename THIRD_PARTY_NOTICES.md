# Third-party notices

The music auto-trim decision logic in `src/bookmarklet.js` is adapted from
`src/trim.ts` in https://github.com/staybased/spaces-mixer at commit
`fbe441adc75fa195e27087131a28077ac1fb14df`. The bookmarklet uses a lower +12 dB
boost limit and smooth Web Audio gain changes. Source metering is before its
trim and channel fader. The upstream timing, silence hold and deadband informed
this adaptation. Native audio capture and OBS integration are not included.

MIT License

Copyright (c) 2026 staybased and Spaces Mixer contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
